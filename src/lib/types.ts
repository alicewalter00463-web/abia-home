export type AppRole = "seeker" | "landlord" | "agent" | "seller" | "admin";

type Table<Row> = { Row: Row; Insert: Partial<Row>; Update: Partial<Row>; Relationships: [] };

export type Database = {
  public: {
    Tables: {
      profiles: Table<{ id: string; display_name: string | null; is_suspended: boolean }>;
      user_roles: Table<{ id: string; user_id: string; role: AppRole }>;
      role_requests: Table<{
        id: string;
        user_id: string;
        role: AppRole;
        status: "pending" | "approved" | "rejected";
        reason: string | null;
        created_at: string;
      }>;
    };
    Views: Record<never, never>;
    Functions: {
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
