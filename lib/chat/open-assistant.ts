export const OPEN_ASSISTANT_EVENT = 'event-catering:open-assistant'

export function openEventAssistant() {
  window.dispatchEvent(new Event(OPEN_ASSISTANT_EVENT))
}
