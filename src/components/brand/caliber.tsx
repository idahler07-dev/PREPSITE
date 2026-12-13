import { useId } from "react";
import { LOGO_VIEWBOX, MARK_VIEWBOX, appIconInner, logoInner, markInner, type LogoTone } from "@/lib/caliber-brand";
import { cn } from "@/lib/utils";

/*
 * The markup comes from src/lib/caliber-brand.ts (static artwork, no user
 * input), shared with the icon generator so the app and the files match.
 */

type Props = { className?: string; title?: string; tone?: LogoTone | "auto" };

function useSvgId() {
  return useId().replace(/[^a-zA-Z0-9-]/g, "");
}

function Svg({ viewBox, className, title, html }: { viewBox: string; className?: string; title?: string; html: string }) {
  return (
    <svg
      viewBox={viewBox}
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Cal: the cyan C with ink eyes. `auto` shows the dark version in dark mode. */
export function CaliberMark({ className, title, tone = "auto" }: Props) {
  const id = useSvgId();
  if (tone !== "auto") return <Svg viewBox={MARK_VIEWBOX} className={cn("h-8 w-auto", className)} title={title} html={markInner(tone, id)} />;
  return (
    <>
      <Svg viewBox={MARK_VIEWBOX} className={cn("h-8 w-auto dark:hidden", className)} title={title} html={markInner("light", `${id}l`)} />
      <Svg viewBox={MARK_VIEWBOX} className={cn("hidden h-8 w-auto dark:block", className)} title={title} html={markInner("dark", `${id}d`)} />
    </>
  );
}

/** Full logo: Cal + "caliber" with the coral i-dot. `auto` follows the theme. */
export function CaliberLogo({ className, title = "Caliber", tone = "auto" }: Props) {
  const id = useSvgId();
  if (tone !== "auto") return <Svg viewBox={LOGO_VIEWBOX} className={cn("h-7 w-auto", className)} title={title} html={logoInner(tone, id)} />;
  return (
    <>
      <Svg viewBox={LOGO_VIEWBOX} className={cn("h-7 w-auto dark:hidden", className)} title={title} html={logoInner("light", `${id}l`)} />
      <Svg viewBox={LOGO_VIEWBOX} className={cn("hidden h-7 w-auto dark:block", className)} title={title} html={logoInner("dark", `${id}d`)} />
    </>
  );
}

/** The app icon tile (cyan squircle, white C). */
export function CaliberAppIcon({ className, title }: { className?: string; title?: string }) {
  const id = useSvgId();
  return <Svg viewBox="0 0 120 120" className={cn("size-10", className)} title={title} html={appIconInner(id)} />;
}
