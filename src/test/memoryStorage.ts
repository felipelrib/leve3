import type { KeyValueStorage } from '../domain/storage'

/** In-memory fake of window.localStorage for unit tests. */
export class MemoryStorage implements KeyValueStorage {
  private readonly values = new Map<string, string>()

  getItem(key: string): string | null {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value)
  }
}
