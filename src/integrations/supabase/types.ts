export type AppRole = "seeker" | "landlord" | "agent" | "seller" | "admin";

type Table<Row> = { Row: Row; Insert: Partial<Row>; Update: Partial<Row>; Relationships: [] };

export type Database = {
  public: {
    Tables: {
      profiles: Table<{ id: string; display_name: string | null; is_suspended: boolean }>;
      user_roles: Table<{ id: string; user_id: string; role: AppRole }>;
      role_requests: Table<{
        details: Record<string, string> | null;
        id: string;
        user_id: string;
        role: AppRole;
        status: "pending" | "approved" | "rejected";
        reason: string | null;
        created_at: string;
      }>;
      listings: Table<{
        id: string; owner_id: string; title: string; purpose: string; category: string;
        price: number; agency_fee: number | null; legal_fee: number | null; caution_fee: number | null; inspection_fee: number | null; city: string; area: string; bedrooms: number | null;
        description: string; whatsapp: string; status: string;
        rejection_reason: string | null; created_at: string;
      }>;
      listing_images: Table<{ id: string; listing_id: string; path: string }>;
      listing_private: Table<{ listing_id: string; address: string }>;
      listing_reports: Table<{ id: string; listing_id: string; reason: string; details: string | null; status: string; reporter_id: string | null; admin_note: string | null; created_at: string }>;
      favourites: Table<{ user_id: string; listing_id: string }>;
      viewing_requests: Table<{ id: string; listing_id: string; listing_title: string; tenant_id: string; name: string; phone: string; preferred_at: string; status: string; reply: string | null }>;
      listing_history: Table<{ id: number; listing_id: string; to_status: string; reason: string | null; created_at: string }>;
    };
    Views: Record<never, never>;
    Functions: {
      admin_list_listers: { Args: Record<never, never>; Returns: { user_id: string; email: string; name: string | null; checked_at: string | null }[] };
      admin_set_identity_check: { Args: { _user_id: string; _checked: boolean }; Returns: undefined };
      checked_listings: { Args: Record<never, never>; Returns: { listing_id: string; checked_at: string }[] };
      close_listing: { Args: { _id: string }; Returns: undefined };
      renew_listing: { Args: { _id: string }; Returns: undefined };
      admin_remove_listing: { Args: { _id: string; _category: string; _reason: string }; Returns: undefined };
      admin_set_user_suspension: { Args: { _target_user_id: string; _suspended: boolean; _reason: string }; Returns: undefined };
      respond_viewing: { Args: { _id: string; _accept: boolean; _reply?: string }; Returns: undefined };
      cancel_viewing: { Args: { _id: string }; Returns: undefined };
      admin_list_admins: { Args: Record<never, never>; Returns: { user_id: string; email: string }[] };
      admin_add_admin: { Args: { _email: string }; Returns: undefined };
      admin_remove_admin: { Args: { _user_id: string }; Returns: undefined };
      admin_review_listing: { Args: { _id: string; _approve: boolean; _reason?: string }; Returns: undefined };
      mark_listing_unavailable: { Args: { _id: string }; Returns: undefined };
      is_active_admin: { Args: Record<never, never>; Returns: boolean };
      request_marketplace_role: { Args: { _role: AppRole }; Returns: undefined };
      admin_review_role_request: {
        Args: { _request_id: string; _approve: boolean; _reason?: string };
        Returns: undefined;
      };
    };
    Enums: { app_role: AppRole };
    CompositeTypes: Record<never, never>;
  };
};
