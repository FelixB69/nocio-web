'use client';

import { useState } from 'react';
import { DropdownMenu, DropdownMenuItem, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { UserIcon } from '@/components/user-icon';
import { InvitationDialog } from '@/features/wedding/components/invitation-dialog';
import { useMe } from '../hooks/use-me';
import { useSignOut } from '../hooks/use-sign-out';

export function AccountMenu({ disabled }: { readonly disabled?: boolean }) {
  const { data: me } = useMe();
  const { signOut, isPending } = useSignOut();
  const [inviting, setInviting] = useState(false);

  return (
    <>
      <DropdownMenu
        trigger={
          <button
            type="button"
            className="btn btn-square btn-ghost"
            aria-label="Compte"
            disabled={disabled || isPending}
          >
            <UserIcon className="size-6" />
          </button>
        }
      >
        <DropdownMenuLabel>{me?.email}</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => setInviting(true)}>
          Inviter l&apos;autre personne
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={signOut}>Se déconnecter</DropdownMenuItem>
      </DropdownMenu>
      <InvitationDialog open={inviting} onClose={() => setInviting(false)} />
    </>
  );
}
