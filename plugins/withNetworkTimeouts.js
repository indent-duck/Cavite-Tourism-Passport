// @ts-check
const { withMainApplication } = require("expo/config-plugins");

/**
 * Gives the app's Android network requests a 30-second timeout.
 *
 * React Native's OkHttp clients have no timeouts at all, and expo-image
 * downloads photos with one of them. OkHttp runs at most 5 requests per host
 * at once, so a few downloads that stall on a weak signal hold every later
 * photo from Supabase Storage back until the connection finally drops: whole
 * screens of photos stay blank, and pulling to refresh doesn't help.
 *
 * The timeout counts silence, not total time: a request fails only when no
 * bytes move for 30 seconds, so a slow upload that keeps moving isn't cut off.
 *
 * It is set as React Native's OkHttp client factory, which every client made
 * through OkHttpClientProvider uses: fetch (supabase-js), expo-image,
 * expo/fetch and React Native's Image. WebSockets and the dev server's bundle
 * downloads set their own timeouts on top, so they're unaffected. The clients
 * keep their own dispatchers, as before, so photo downloads never queue
 * behind API calls.
 *
 * Unlike React Native's default for fetch, the clients have no HTTP cache:
 * Supabase's API responses carry no cache headers, so it never served them,
 * and expo-image keeps its own disk cache of photos.
 */

const TIMEOUT_SECONDS = 30;

// Present once the factory is in, so running prebuild again changes nothing
const MARKER = "OkHttpClientProvider.setOkHttpClientFactory";

const IMPORTS = [
  "import com.facebook.react.modules.network.OkHttpClientFactory",
  "import com.facebook.react.modules.network.OkHttpClientProvider",
  "import java.util.concurrent.TimeUnit",
];

// Runs first thing in onCreate, before React Native or Glide make a client
const FACTORY = `
    // Network timeouts: see plugins/withNetworkTimeouts.js
    ${MARKER}(
      OkHttpClientFactory {
        OkHttpClientProvider.createClientBuilder()
          .connectTimeout(${TIMEOUT_SECONDS}, TimeUnit.SECONDS)
          .readTimeout(${TIMEOUT_SECONDS}, TimeUnit.SECONDS)
          .writeTimeout(${TIMEOUT_SECONDS}, TimeUnit.SECONDS)
          .build()
      }
    )
`;

/**
 * @param {string} contents MainApplication.kt
 * @returns {string}
 */
function addTimeoutFactory(contents) {
  if (contents.includes(MARKER)) return contents;

  const onCreate = /(override fun onCreate\(\)\s*\{\s*\n\s*super\.onCreate\(\))/;
  if (!onCreate.test(contents)) {
    // Fail the build rather than ship without the timeouts
    throw new Error(
      "withNetworkTimeouts: couldn't find super.onCreate() in MainApplication.kt",
    );
  }

  const missingImports = IMPORTS.filter((line) => !contents.includes(line));
  return contents
    .replace(/^(package [^\n]+\n)/m, `$1\n${missingImports.join("\n")}\n`)
    .replace(onCreate, `$1\n${FACTORY}`);
}

/** @type {import("expo/config-plugins").ConfigPlugin} */
const withNetworkTimeouts = (config) =>
  withMainApplication(config, (config) => {
    if (config.modResults.language !== "kt") {
      throw new Error("withNetworkTimeouts: expected a Kotlin MainApplication");
    }
    config.modResults.contents = addTimeoutFactory(config.modResults.contents);
    return config;
  });

module.exports = withNetworkTimeouts;
