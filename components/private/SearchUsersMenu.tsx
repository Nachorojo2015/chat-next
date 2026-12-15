import { getUsers } from "@/actions/private/get-users";
import { useSidebarStore } from "@/store/sidebar-store";
import { MoveLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SearchUsersItem } from "./SearchUsersItem";
import { toast } from "sonner";

interface SearchUsers {
  id: string;
  fullname: string;
  username: string;
  profile_picture: string;
}

export const SearchUsersMenu = () => {
  const closeSearchUsersMenu = useSidebarStore(
    (state) => state.closeSearchUsersMenu
  );

  const [search, setSearch] = useState("");
  const [searchUsers, setSearchUsers] = useState<SearchUsers[]>([]);
  const [hasMore, setHasMore] = useState(false);

  const [loader, setLoader] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Descarta respuestas viejas si el usuario siguió escribiendo
  const requestId = useRef(0);

  useEffect(() => {
    const currentRequest = ++requestId.current;

    // Esperamos a que deje de escribir antes de buscar
    const timeout = setTimeout(async () => {
      setLoader(true);

      const { ok, message, users, hasMore } = await getUsers({ search });

      if (currentRequest !== requestId.current) return;

      setLoader(false);

      if (!ok) {
        return toast.error(message);
      }

      setSearchUsers(users as SearchUsers[]);
      setHasMore(Boolean(hasMore));
    }, 300);

    return () => clearTimeout(timeout);
  }, [search]);

  const onLoadMore = async () => {
    const currentRequest = requestId.current;

    setLoadingMore(true);

    const { ok, message, users, hasMore } = await getUsers({
      search,
      offset: searchUsers.length,
    });

    setLoadingMore(false);

    if (currentRequest !== requestId.current) return;

    if (!ok) {
      return toast.error(message);
    }

    setSearchUsers((prev) => [...prev, ...(users as SearchUsers[])]);
    setHasMore(Boolean(hasMore));
  };

  return (
    <>
      <nav className="flex items-center gap-6 p-2">
        <button
          onClick={closeSearchUsersMenu}
          className="cursor-pointer transition-colors duration-300 hover:bg-base-300 p-2 rounded-full"
          title="Volver a la lista de chats"
        >
          <MoveLeft size={24} />
        </button>
        <h2 className="text-xl font-semibold">Usuarios</h2>
      </nav>

      <div className="px-3">
        <input
          type="search"
          className="input w-full"
          placeholder="Buscar por nombre o usuario..."
          value={search}
          maxLength={50}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="relative flex flex-1">
        <ul className="overflow-y-auto scrollbar-transparent p-3 overflow-x-hidden absolute h-full w-full">
          {loader ? (
            <div className="grid place-content-center h-full">
              <span className="loading loading-dots loading-md"></span>
            </div>
          ) : (
            <>
              {searchUsers.map((user) => (
                <SearchUsersItem
                  key={user.id}
                  id={user.id}
                  fullname={user.fullname}
                  username={user.username}
                  profile_picture={user.profile_picture}
                />
              ))}

              {searchUsers.length === 0 && (
                <p className="text-center text-sm opacity-70 mt-4">
                  No se encontraron usuarios
                </p>
              )}

              {hasMore && (
                <button
                  className="btn btn-ghost w-full mt-2"
                  onClick={onLoadMore}
                  disabled={loadingMore}
                  title="Cargar más usuarios"
                >
                  {loadingMore ? (
                    <span className="loading loading-dots loading-sm"></span>
                  ) : (
                    "Ver más"
                  )}
                </button>
              )}
            </>
          )}
        </ul>
      </div>
    </>
  );
};
