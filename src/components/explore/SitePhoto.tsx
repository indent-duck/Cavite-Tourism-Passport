import type { Category, Site } from "@/data/types";
import { usePhotoFailed } from "@/hooks/usePhotoFailed";
import { CATEGORY_COLORS, CATEGORY_ICONS, categoryTint } from "@/theme/categories";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

export interface SitePhotoProps {
  site: Site;
  /** Size of the category icon shown when there is no photo */
  iconSize?: number;
}

/**
 * Site cover photo. Without one, or when it fails to load, shows the
 * category tile, so photo-less cards still read as designed.
 */
export function SitePhoto({ site, iconSize = 40 }: SitePhotoProps) {
  const photo = usePhotoFailed(site.imageUrl);

  if (site.imageUrl && !photo.failed) {
    return (
      <Image
        source={{ uri: site.imageUrl }}
        style={styles.fill}
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
        recyclingKey={site.id}
        accessible={false}
        onError={photo.onError}
      />
    );
  }

  return <SiteCategoryTile category={site.category} iconSize={iconSize} />;
}

export interface SiteCategoryTileProps {
  category: Category;
  iconSize?: number;
}

/**
 * What shows in place of a site photo: a tile tinted in the category color
 * with the category icon. Fills its parent.
 */
export function SiteCategoryTile({ category, iconSize = 40 }: SiteCategoryTileProps) {
  return (
    <View
      style={[
        styles.fill,
        styles.placeholder,
        { backgroundColor: categoryTint(category) },
      ]}
    >
      <Ionicons
        name={CATEGORY_ICONS[category]}
        size={iconSize}
        color={CATEGORY_COLORS[category]}
        style={styles.icon}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    opacity: 0.5,
  },
});
