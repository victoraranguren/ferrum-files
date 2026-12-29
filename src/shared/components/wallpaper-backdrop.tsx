import { useTheme } from '@/core/theme/use-theme';

export function WallpaperBackdrop() {
  const { activeWallpaperUrl, config } = useTheme();

  if (!activeWallpaperUrl) return null;

  return (
    <div aria-hidden="true" className="ferrum-wallpaper-layer">
      <div
        className="ferrum-wallpaper-image"
        style={{
          backgroundImage: activeWallpaperUrl,
          filter: `blur(${config.wallpaperBlur}px) brightness(${config.wallpaperBrightness}%)`,
        }}
      />
    </div>
  );
}
