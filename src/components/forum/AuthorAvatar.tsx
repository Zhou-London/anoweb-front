import { Avatar } from "@nowquant/nqui";

// Author avatar with a blank placeholder for legacy posts without author data.
export default function AuthorAvatar({
  name,
  photo,
  size = "md",
}: {
  name: string;
  photo: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}) {
  if (!name) {
    return <Avatar size={size} fallback={<span aria-hidden className="size-full bg-surface-2" />} />;
  }
  return <Avatar src={photo || undefined} name={name} size={size} />;
}
