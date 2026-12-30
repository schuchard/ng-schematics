import { stripVTControlCharacters } from 'node:util';
import * as fuzzy from 'fuzzy';

export type InquirerSearchSource = (previousAnswers: any, input: string) => Promise<any>;
export interface IFuzzySearch {
  displayString: string;
}
export interface IMapAstQuery extends IFuzzySearch {
  path: string;
  matches: string[];
  matchesLength: number;
  isMatch: boolean;
}

export function autoCompleteDecoratorFiles(choices: IMapAstQuery[]): Promise<IMapAstQuery> {
  return autoCompletePrompt<IMapAstQuery>(fuzzySearch({ choices }), {
    message: 'Select a Component, Pipe, Directive, or Service',
  });
}

export function fuzzySearch({ choices }: { choices: IFuzzySearch[] }) {
  return async (input: string, term?: string) =>
    fuzzy
      .filter(term ?? input ?? '', choices, {
        extract: (choice) => choice.displayString,
      })
      .map(({ original, string }) => {
        const name = stripVTControlCharacters(string);
        return { value: original, name, short: name };
      });
}

export async function autoCompletePrompt<T extends Record<string, any>>(
  source: InquirerSearchSource,
  {
    message,
    pageSize = 5,
    suggestOnly = false,
  }: {
    message: string;
    key?: string;
    pageSize?: number;
    suggestOnly?: boolean;
  }
): Promise<any> {
  const { default: search } = await import('@inquirer/search');
  return search<T>({
    message,
    pageSize,
    source: async (term = '') => {
      const choices = await source({}, term);
      return suggestOnly && term ? [term, ...choices] : choices;
    },
  });
}
