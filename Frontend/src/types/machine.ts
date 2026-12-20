export interface Machine {
    id: number;
    name: string;
    status: "AVAILABLE" | "RUNNING" | "RESERVED";
    reservedBy? : string | null;
    reservedAt? : string | null;
}