import InvitationShell from "./invitation-shell";

type SearchParams = Record<string, string | string[] | undefined>;

function getGuestName(searchParams: SearchParams) {
  const value = searchParams.to;
  const candidate = Array.isArray(value) ? value[0] : value;

  if (!candidate) {
    return "Guest";
  }

  const name = candidate.trim().replace(/[\u0000-\u001F\u007F]/g, "");
  return name.slice(0, 80) || "Guest";
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const guestName = getGuestName(await searchParams);

  return <InvitationShell guestName={guestName} />;
}
