import { getGroup } from "@/actions/group/get-group";
import { OptionsGroupMenu } from "@/components/group/OptionsGroupMenu";
import { MediaFileMessage } from "@/components/messages/MediaFileMessage";
import { MessageInput } from "@/components/messages/MessageInput";
import { MessagesContainer } from "@/components/messages/MessagesContainer";
import BackHome from "@/components/ui/BackHome";
import { JoinGroupButton } from "@/components/group/JoinGroupButton";
import Image from "next/image";
import { notFound } from "next/navigation";

interface Params {
  params: {
    id: string;
  };
}

export async function generateMetadata({ params }: Params) {
  const { id } = await params;
  const group = await getGroup({ chatId: id });

  if (!group) {
    return { title: "Grupo no encontrado" };
  }

  return {
    title: group.title,
    description: group.description,
  };
}

export default async function GroupPage({ params }: Params) {
  const { id } = await params;

  const group = await getGroup({ chatId: id });

  if (!group) {
    notFound();
  }

  return (
    <>
      <header className="flex items-center gap-3 bg-base-200 p-1">
        <BackHome />

        <div className="flex items-center gap-3">
          <Image
            src={group?.picture ?? "/group-default.png"}
            alt="user-image"
            width={30}
            height={30}
            className="w-10 h-10 object-cover rounded-full"
          />
          <div>
            <p className="text-lg">{group?.title}</p>
            <p className="text-xs">
              {group?.quantity_members > 1
                ? `${group.quantity_members} miembros`
                : `${group.quantity_members} miembro`}
            </p>
          </div>
        </div>

        <OptionsGroupMenu
          chatId={id}
          groupRole={group.role}
          groupTitle={group.title}
          groupMembers={group.quantity_members}
          groupDescription={group.description}
          groupImage={group.picture}
          groupType={group.is_public}
        />
      </header>

      <MessagesContainer chatId={id} />

      <footer className="flex items-center gap-3 bg-base-200 p-2">
        {group.role ? (
          <>
            <MediaFileMessage chatId={id} />

            <MessageInput chatId={id} />
          </>
        ) : (
          // Si no es miembro puede leer, pero para escribir tiene que unirse
          <JoinGroupButton groupId={id} />
        )}
      </footer>
    </>
  );
}
