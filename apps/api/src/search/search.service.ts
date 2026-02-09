import { Injectable, OnModuleInit } from '@nestjs/common';
import { MeiliSearch } from 'meilisearch';

@Injectable()
export class SearchService implements OnModuleInit {
  private client: MeiliSearch;
  private indexName = 'recipes';

  constructor() {
    this.client = new MeiliSearch({
      host: process.env.MEILI_HOST || 'http://meilisearch:7700',
      apiKey:
        process.env.MEILI_MASTER_KEY ||
        'masterKey123LengthMustBeMoreThan16Chars',
    });
  }

  async onModuleInit() {
    await this.ensureIndex();
  }

  async ensureIndex() {
    const index = this.client.index(this.indexName);
    try {
      await index.getStats();
    } catch (e) {
      await this.client.createIndex(this.indexName, { primaryKey: 'id' });
    }

    await index.updateFilterableAttributes(['categorySlug', 'difficulty']);
    await index.updateSortableAttributes(['createdAt', 'reviewsCount']);
    await index.updateSearchableAttributes([
      'title',
      'description',
      'ingredients',
    ]);
  }

  async addDocuments(documents: any[]) {
    await this.client.index(this.indexName).addDocuments(documents);
  }

  async deleteDocument(id: string) {
    await this.client.index(this.indexName).deleteDocument(id);
  }

  async deleteAllDocuments() {
    await this.client.index(this.indexName).deleteAllDocuments();
  }

  async countDocuments(): Promise<number> {
    const stats = await this.client.index(this.indexName).getStats();
    return stats.numberOfDocuments;
  }

  async search(query: string, category?: string) {
    const index = this.client.index(this.indexName);
    const searchParams: any = { limit: 20 };

    if (category) {
      searchParams.filter = `categorySlug = "${category}"`;
    }

    const result = await index.search(query, searchParams);
    return result.hits.map((hit: any) => hit.id);
  }
}
