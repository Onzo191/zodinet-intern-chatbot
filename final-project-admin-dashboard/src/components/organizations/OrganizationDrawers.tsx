import { OrganizationDrawersProps } from "../../types";
import { OrganizationCreateDrawer } from "./OrganizationCreateDrawer";
import { OrganizationEditDrawer } from "./OrganizationEditDrawer";
import { OrganizationViewDrawer } from "./OrganizationViewDrawer";

export function OrganizationDrawers({
    selectedOrgId,
    viewDrawerOpen,
    editDrawerOpen,
    createDrawerOpen,
    onViewDrawerClose,
    onEditDrawerClose,
    onCreateDrawerClose,
    onEditOrganization
}: OrganizationDrawersProps) {
    return (
        <>
            <OrganizationCreateDrawer
                open={createDrawerOpen}
                onClose={onCreateDrawerClose}
            />
            <OrganizationEditDrawer
                selectedOrgId={selectedOrgId}
                open={editDrawerOpen}
                onClose={onEditDrawerClose}
                onEditOrganization={onEditOrganization}
            />
            <OrganizationViewDrawer
                selectedOrgId={selectedOrgId}
                open={viewDrawerOpen}
                onClose={onViewDrawerClose}
            />
        </>
    );
}
