import { PhotoViewer } from "@/components/ui/PhotoViewer";
import { usePhotoFailed } from "@/hooks/usePhotoFailed";
import { colors, radii, spacing } from "@/theme";
import { Image } from "expo-image";
import { useRef, useState, type ReactNode } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";

export interface PhotoGalleryProps {
  /** Photo URLs in display order, cover first */
  urls: string[];
  /** What the photos are of (read out by screen readers), e.g. the site's name */
  title: string;
  /**
   * Shown when there are no photos, and in place of any photo that fails to
   * load (e.g. the category tile)
   */
  placeholder: ReactNode;
}

/**
 * Photos swiped sideways one at a time, with dots for the current one.
 * Tapping a photo opens it full screen (PhotoViewer). Fills its parent, which
 * sets the size. Used by the site and event detail screens.
 */
export function PhotoGallery({ urls, title, placeholder }: PhotoGalleryProps) {
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  // The photo open full screen, or null when the viewer is closed
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const listRef = useRef<FlatList<string>>(null);

  if (urls.length === 0) {
    return <>{placeholder}</>;
  }

  const hasSeveral = urls.length > 1;

  const handleLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  };

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width === 0) return;
    setIndex(Math.round(event.nativeEvent.contentOffset.x / width));
  };

  const goTo = (next: number, animated: boolean) => {
    if (next < 0 || next >= urls.length) return;
    listRef.current?.scrollToIndex({ index: next, animated });
    setIndex(next);
  };

  // Back from full screen on the photo it was left on
  const handleViewerClose = (lastIndex: number) => {
    setViewerIndex(null);
    if (lastIndex !== index) goTo(lastIndex, false);
  };

  // Screen readers: swipe up or down to change the photo, double tap to open it
  const handleAccessibilityAction = (event: AccessibilityActionEvent) => {
    const action = event.nativeEvent.actionName;
    if (action === "increment") goTo(index + 1, true);
    if (action === "decrement") goTo(index - 1, true);
    if (action === "activate") setViewerIndex(index);
  };

  return (
    <View
      style={styles.fill}
      onLayout={handleLayout}
      accessible
      accessibilityRole={hasSeveral ? "adjustable" : "imagebutton"}
      accessibilityLabel={hasSeveral ? `Photos of ${title}` : `Photo of ${title}`}
      accessibilityValue={hasSeveral ? { text: `${index + 1} of ${urls.length}` } : undefined}
      accessibilityHint="Opens the photo full screen"
      accessibilityActions={[
        { name: "activate" },
        ...(hasSeveral ? [{ name: "increment" }, { name: "decrement" }] : []),
      ]}
      onAccessibilityAction={handleAccessibilityAction}
    >
      {width > 0 && (
        <FlatList
          ref={listRef}
          data={urls}
          keyExtractor={(url, i) => `${i}-${url}`}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleScrollEnd}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          renderItem={({ item, index: i }) => (
            <Pressable onPress={() => setViewerIndex(i)} accessible={false}>
              <GalleryPhoto uri={item} width={width} placeholder={placeholder} />
            </Pressable>
          )}
        />
      )}

      {hasSeveral && (
        <View style={styles.dots} pointerEvents="none">
          {urls.map((url, i) => (
            <View key={`${i}-${url}`} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      )}

      {viewerIndex !== null && (
        <PhotoViewer
          urls={urls}
          initialIndex={viewerIndex}
          title={title}
          onClose={handleViewerClose}
        />
      )}
    </View>
  );
}

interface GalleryPhotoProps {
  uri: string;
  width: number;
  placeholder: ReactNode;
}

/** One page: the photo, or the placeholder if it fails to load */
function GalleryPhoto({ uri, width, placeholder }: GalleryPhotoProps) {
  const photo = usePhotoFailed(uri);

  if (photo.failed) {
    return <View style={{ width, height: "100%" }}>{placeholder}</View>;
  }

  return (
    <Image
      source={{ uri }}
      style={{ width, height: "100%" }}
      contentFit="cover"
      transition={200}
      cachePolicy="memory-disk"
      recyclingKey={uri}
      accessible={false}
      onError={photo.onError}
    />
  );
}

const DOT_SIZE = 6;

const styles = StyleSheet.create({
  fill: {
    width: "100%",
    height: "100%",
  },
  dots: {
    position: "absolute",
    bottom: spacing.sm,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    backgroundColor: colors.scrim,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
  },
  dotActive: {
    width: DOT_SIZE * 2.5,
    backgroundColor: colors.background,
  },
});
