import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";

export function FavouriteButton({ listingId, onChange }: { listingId: string; onChange?: () => void }) {
  const userId = useSession()?.user.id;
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!userId) return;
    supabase
      .from("favourites")
      .select("listing_id")
      .eq("listing_id", listingId)
      .then(({ data }) => setSaved(!!data?.length));
  }, [userId, listingId]);

  if (!userId) return null;

  async function toggle() {
    const { error } = saved
      ? await supabase.from("favourites").delete().eq("listing_id", listingId)
      : await supabase.from("favourites").insert({ listing_id: listingId });
    setFailed(!!error);
    if (error) return;
    setSaved(!saved);
    onChange?.();
  }

  return (
    <>
      <Button variant="outline-forest" className="w-full" aria-pressed={saved} onClick={toggle}>
        {saved ? "♥ Saved" : "♡ Save"}
      </Button>
      {failed && <p role="alert" className="text-sm">Could not update. Please try again.</p>}
    </>
  );
}
