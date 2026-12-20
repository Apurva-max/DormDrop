export type Notification_type = "success" | "warning" | "info";

export interface Notification_Data {
    id: number,
    title: string,
    message: string,
    time: string,
    type: Notification_type
}