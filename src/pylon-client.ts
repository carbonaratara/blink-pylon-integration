// -----------------------------------------------------------
// Pylon API client for the Blink integration
// -----------------------------------------------------------

export interface PylonConfig {
  /** Pylon API base URL, e.g. https://api.usepylon.com */
  apiUrl: string;
  /** Pylon API token (Admin-created) */
  apiToken: string;
}

export interface PylonAccount {
  id: string;
  name: string;
  domain?: string;
  created_at: string;
  custom_fields?: Record<string, string>;
}

export interface PylonIssue {
  id: string;
  title: string;
  body?: string;
  state: string;
  account_id?: string;
  created_at: string;
}

export interface PylonMessage {
  id: string;
  body: string;
  issue_id: string;
  sender_type: "agent" | "customer";
  created_at: string;
}

export class PylonClient {
  private readonly baseUrl: string;
  private readonly headers: Record<string, string>;

  constructor(config: PylonConfig) {
    this.baseUrl = config.apiUrl.replace(/\/$/, "");
    this.headers = {
      Authorization: `Bearer ${config.apiToken}`,
      "Content-Type": "application/json",
    };
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown
  ): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: this.headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Pylon API error ${response.status}: ${text}`);
    }

    return response.json() as T;
  }

  // ---------------------- Accounts ----------------------

  async listAccounts(): Promise<PylonAccount[]> {
    const res = await this.request<{ data: PylonAccount[] }>(
      "GET",
      "/accounts"
    );
    return res.data;
  }

  async getAccount(id: string): Promise<PylonAccount> {
    return this.request<PylonAccount>("GET", `/accounts/${id}`);
  }

  // ---------------------- Issues ------------------------

  async createIssue(data: {
    title: string;
    body: string;
    account_id: string;
    tags?: string[];
  }): Promise<PylonIssue> {
    return this.request<PylonIssue>("POST", "/issues", data);
  }

  async listIssues(filters?: {
    account_id?: string;
  }): Promise<PylonIssue[]> {
    const params = new URLSearchParams();
    if (filters?.account_id) {
      params.set("account_id", filters.account_id);
    }
    const res = await this.request<{ data: PylonIssue[] }>(
      "GET",
      `/issues?${params}`
    );
    return res.data;
  }

  // ---------------------- Messages ----------------------

  async createMessage(data: {
    issue_id: string;
    body: string;
  }): Promise<PylonMessage> {
    return this.request<PylonMessage>("POST", "/messages", {
      ...data,
      sender_type: "agent",
    });
  }

  async listMessages(issue_id: string): Promise<PylonMessage[]> {
    const res = await this.request<{ data: PylonMessage[] }>(
      "GET",
      `/issues/${issue_id}/messages`
    );
    return res.data;
  }
}
