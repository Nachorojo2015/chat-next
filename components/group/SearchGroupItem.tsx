import Image from "next/image";
import Link from "next/link";

interface Props {
  id: string;
  title: string;
  picture: string;
  quantity_members: number;
}

export const SearchGroupItem = ({
  id,
  title,
  picture,
  quantity_members,
}: Props) => {
  return (
    <Link
      href={`/g/${id}`}
      className="flex items-center gap-4 hover:bg-base-300 p-2 rounded-lg transition cursor-pointer"
    >
      <Image
        src={picture || "/group-default.png"}
        alt={title}
        width={48}
        height={48}
        className="object-cover rounded-full w-12 h-12 shrink-0"
      />
      <div className="min-w-0 flex-1">
        <p className="font-medium truncate">{title}</p>
        <p className="text-sm opacity-70">
          {Number(quantity_members) === 1
            ? "1 miembro"
            : `${quantity_members} miembros`}
        </p>
      </div>
    </Link>
  );
};
