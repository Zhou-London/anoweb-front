"use client";

import { themeInitScript } from "@nowquant/nqui";

/** Applies the stored colour scheme before first paint (see `useTheme`). */
export default function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />;
}
