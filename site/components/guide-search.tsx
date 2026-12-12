'use client';

import { useMemo } from 'react';
import { useStaticSearch } from 'fumadocs-core/search/client/orama-static';
import {
  SearchDialog, SearchDialogClose, SearchDialogContent, SearchDialogHeader,
  SearchDialogIcon, SearchDialogInput, SearchDialogList, SearchDialogOverlay,
} from 'fumadocs-ui/components/dialog/search';
import type { SharedProps } from 'fumadocs-ui/contexts/search';
import { prioritizeSkills, type Skill } from '../lib/skill-search';

export function GuideSearch({ api, skills = [], open, onOpenChange }: SharedProps & {
  api?: string;
  skills?: Skill[];
}) {
  const search = useStaticSearch({ from: api });
  const { data, search: query } = search;
  const items = useMemo(() => {
    const current = data?.query === query ? data.items : undefined;
    const ranked = prioritizeSkills(query, skills, current ?? []);
    return current || ranked.length ? ranked : null;
  }, [data, query, skills]);

  return (
    <SearchDialog open={open} onOpenChange={onOpenChange} {...search}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList items={items} />
      </SearchDialogContent>
    </SearchDialog>
  );
}
