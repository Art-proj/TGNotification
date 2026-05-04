export interface NotificationEvent {
  /** UUID v4 — обеспечивает идемпотентность */
  id: string;
  /** Тип события, например: 'user.registered', 'order.created' */
  type: string;
  /** Произвольные данные события */
  payload: Record<string, unknown>;
  /** ISO timestamp момента создания */
  createdAt: string;
}
