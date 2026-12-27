import { Tab, TabList, Tabs } from "@nowquant/nqui";

export interface LinkTab {
  id: string;
  href: string;
  label: string;
}

/** Filter or sort switcher whose options are plain links, so a view is a URL
 * and works without client JS. The selected option is the current URL's. */
export default function LinkTabs({
  items,
  selected,
  label,
  variant = "soft",
  className,
}: {
  items: LinkTab[];
  selected: string;
  label: string;
  variant?: "soft" | "text" | "segmented" | "underline";
  className?: string;
}) {
  return (
    <Tabs
      variant={variant}
      size="sm"
      selectedKey={selected}
      keyboardActivation="manual"
      className={`min-w-0 max-w-full ${className ?? ""}`}
    >
      {/* Wrap instead of scrolling: every option stays visible at any width. */}
      <TabList aria-label={label} className="flex-wrap">
        {items.map((item) => (
          <Tab key={item.id} id={item.id} href={item.href}>
            {item.label}
          </Tab>
        ))}
      </TabList>
    </Tabs>
  );
}
