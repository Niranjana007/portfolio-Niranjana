
/**
 * Supabase-backed portfolio content repository.
 * Published content is public-readable.
 * Draft content is administrator-only through RLS.
 */
import { supabase } from '@/lib/supabase';
import { localContentRepo } from './localContentRepo';
import type { ContentRepository } from './types';
import type { PortfolioContent } from '@/data/types';

const ROW_ID = 'main';

export const supabaseContentRepo: ContentRepository = {
  async loadPublished() {
    const { data, error } = await supabase
      .from('portfolio_published')
      .select('content')
      .eq('id', ROW_ID)
      .maybeSingle();

    if (error) throw error;

    // Preserve existing local content until the first remote publish.
    if (data) return data.content;

    return localContentRepo.loadPublished();
  },

  async savePublished(content: PortfolioContent) {
    const { error } = await supabase
      .from('portfolio_published')
      .upsert({
        id: ROW_ID,
        content,
        updated_at: new Date().toISOString(),
      });

    if (error) throw error;
  },

  async loadDraft() {
    const { data, error } = await supabase
      .from('portfolio_drafts')
      .select('content')
      .eq('id', ROW_ID)
      .maybeSingle();

    if (error) throw error;

    if (data) return data.content;

    return localContentRepo.loadDraft();
  },

  async saveDraft(content: PortfolioContent) {
    const { error } = await supabase
      .from('portfolio_drafts')
      .upsert({
        id: ROW_ID,
        content,
        updated_at: new Date().toISOString(),
      });

    if (error) throw error;
  },

  async clearDraft() {
    const { error } = await supabase
      .from('portfolio_drafts')
      .delete()
      .eq('id', ROW_ID);

    if (error) throw error;

    await localContentRepo.clearDraft();
  },

  async clearAll() {
    const [published, drafts] = await Promise.all([
      supabase.from('portfolio_published').delete().eq('id', ROW_ID),
      supabase.from('portfolio_drafts').delete().eq('id', ROW_ID),
    ]);

    if (published.error) throw published.error;
    if (drafts.error) throw drafts.error;

    await localContentRepo.clearAll();
  },

  subscribe(onChange) {
    const localUnsubscribe = localContentRepo.subscribe(onChange);

    const channel = supabase
      .channel('portfolio-content-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'portfolio_published',
        },
        onChange,
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'portfolio_drafts',
        },
        onChange,
      )
      .subscribe();

    return () => {
      localUnsubscribe();
      void supabase.removeChannel(channel);
    };
  },
};
