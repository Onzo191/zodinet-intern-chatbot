import { UserDrawersProps } from "../../types";
import { UserCreateDrawer } from "./UserCreateDrawer";
import { UserEditDrawer } from "./UserEditDrawer";
import { UserViewDrawer } from "./UserViewDrawer";

export function UserDrawers({
    selectedUserId,
    viewDrawerOpen,
    editDrawerOpen,
    createDrawerOpen,
    onViewDrawerClose,
    onEditDrawerClose,
    onCreateDrawerClose,
    onEditUser
}: UserDrawersProps) {
    return (
        <>
            <UserCreateDrawer
                open={createDrawerOpen}
                onClose={onCreateDrawerClose}
            />
            <UserEditDrawer
                selectedUserId={selectedUserId}
                open={editDrawerOpen}
                onClose={onEditDrawerClose}
                onEditUser={onEditUser}
            />
            <UserViewDrawer
                selectedUserId={selectedUserId}
                open={viewDrawerOpen}
                onClose={onViewDrawerClose}
            />
        </>
    );
}
