import { BrowserDocumentStore } from "@/shared/infrastructure/document-store";
import { createContainer, type Container } from "./container";
import { createSeedDocument } from "./seed";

let instance: { container: Container; store: BrowserDocumentStore } | null = null;

export function getClient() {
  if (!instance) {
    const store = new BrowserDocumentStore(() => createSeedDocument(new Date()));
    instance = { store, container: createContainer(store) };
  }
  return instance;
}
