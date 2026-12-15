import { createPrivateChat } from "@/actions/private/create-private-chat";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { useState } from "react";

interface Props {
  id: string;
  fullname: string;
  username: string;
  profile_picture: string;
}

export const SearchUsersItem = ({
  id,
  fullname,
  username,
  profile_picture,
}: Props) => {
  const router = useRouter();
  const [loader, setLoader] = useState(false);

  const onCreatePrivateChat = async () => {
    setLoader(true);

    const { ok, message, privateChatId } = await createPrivateChat(id);

    setLoader(false);

    if (!ok) {
      return toast.error(message);
    }

    router.push(`/p/${privateChatId}`);
  };

  return (
    <button
      type="button"
      disabled={loader}
      className="flex items-center gap-4 hover:bg-base-300 p-2 rounded-lg transition cursor-pointer w-full text-left disabled:opacity-60"
      onClick={onCreatePrivateChat}
      title={`Chatear con ${fullname}`}
    >
      <Image
        src={profile_picture || "/user-default.png"}
        alt={fullname}
        width={48}
        height={48}
        className="object-cover rounded-full w-12 h-12 shrink-0"
      />
      <div className="min-w-0 flex-1">
        <p className="font-medium truncate">{fullname}</p>
        <p className="text-sm opacity-70 truncate">@{username}</p>
      </div>
      {loader && <span className="loading loading-spinner loading-sm"></span>}
    </button>
  );
};
