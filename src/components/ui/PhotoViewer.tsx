import { usePhotoFailed } from "@/hooks/usePhotoFailed";
import { spacing, typography } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export interface PhotoViewerProps {
  urls: string[];
  /** The photo it opens on */
  initialIndex: number;
  /** What the photos are of (read out with each photo), e.g. the site's name */
  title: string;
  /** Called with the photo showing when it closes (close button or back) */
  onClose: (index: number) => void;
}

const ON_BLACK = "#FFFFFF";

/**
 * Full-screen photos on black, whole (not cropped), swiped sideways.
 * Render it to open it and stop rendering it to close it, so it always starts
 * on initialIndex.
 */
export function PhotoViewer({ urls, initialIndex, title, onClose }: PhotoViewerProps) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(initialIndex);

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(event.nativeEvent.contentOffset.x / width));
  };

  const close = () => onClose(index);

  return (
    <Modal
      visible
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={close}
    >
      <StatusBar style="light" />
      <View style={styles.container}>
        <FlatList
          data={urls}
          keyExtractor={(url, i) => `${i}-${url}`}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={initialIndex}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          onMomentumScrollEnd={handleScrollEnd}
          renderItem={({ item, index: i }) => (
            <ViewerPhoto
              uri={item}
              width={width}
              label={`${title}, photo ${i + 1} of ${urls.length}`}
            />
          )}
        />

        <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
          <Pressable
            onPress={close}
            hitSlop={8}
            style={styles.closeButton}
            accessibilityRole="button"
            accessibilityLabel="Close photos"
          >
            <Ionicons name="close" size={28} color={ON_BLACK} />
          </Pressable>
          {urls.length > 1 && (
            <Text style={styles.counter} accessible={false}>
              {index + 1} / {urls.length}
            </Text>
          )}
        </View>
      </View>
    </Modal>
  );
}

interface ViewerPhotoProps {
  uri: string;
  width: number;
  /** Read out by screen readers */
  label: string;
}

/** One photo, whole; a notice instead if it fails to load (opening the viewer again retries it) */
function ViewerPhoto({ uri, width, label }: ViewerPhotoProps) {
  const photo = usePhotoFailed(uri);

  if (photo.failed) {
    return (
      <View
        style={[styles.failed, { width }]}
        accessible
        accessibilityLabel={`${label}, couldn't load`}
      >
        <Ionicons name="image-outline" size={48} color={ON_BLACK} style={styles.failedIcon} />
        <Text style={styles.failedText}>This photo couldn&apos;t load</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={{ width, height: "100%" }}
      contentFit="contain"
      transition={150}
      cachePolicy="memory-disk"
      recyclingKey={uri}
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      onError={photo.onError}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  failed: {
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  failedIcon: {
    opacity: 0.6,
  },
  failedText: {
    ...typography.bodyMedium,
    color: ON_BLACK,
    opacity: 0.8,
  },
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.sm,
  },
  closeButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  counter: {
    ...typography.labelLarge,
    color: ON_BLACK,
    marginRight: spacing.sm,
    fontFamily: "Inter_600SemiBold",
  },
});
