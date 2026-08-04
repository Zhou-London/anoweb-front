import { Avatar } from "@/components/ui";

// Author avatar with a blank placeholder for legacy posts without author data.
export default function AuthorAvatar({
  name,
  photo,
  size = 32,
}: {
  name: string;
  photo: string;
  size?: number;
}) {
  if (!name) {
    return (
      <span
        aria-hidden
        className="inline-block shrink-0 rounded-full bg-surface-2"
        style={{ width: size, height: size }}
      />
    );
  }
  return <Avatar src={photo} name={name} size={size} />;
}
