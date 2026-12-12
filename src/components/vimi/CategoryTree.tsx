import { useCategoryTreeModel } from '@/features/components/vimi/CategoryTree.model';
import * as Collapsible from '@radix-ui/react-collapsible';
import { ChevronRight } from 'lucide-react';
import CategoryIcon from './CategoryIcon';

export default function CategoryTree(inputProps: Parameters<typeof useCategoryTreeModel>[0]) {
  const model = useCategoryTreeModel(inputProps);
  const { categories, selected, expandedId } = model;
  return (
    <div className="space-y-1">
      {categories
        .filter((category) => !category.parent_id)
        .map((category) => {
          const children = categories.filter((child) => child.parent_id === category.id);
          const open = expandedId === category.id;
          return (
            <Collapsible.Root key={category.id} open={open} onOpenChange={model.onOpenChangeOpen(category)}>
              <div
                data-category-row=""
                className="relative isolate flex items-center rounded-lg hover:bg-accent focus-within:bg-accent"
              >
                <button
                  type="button"
                  aria-pressed={selected === category.id}
                  className="flex min-h-11 flex-1 items-center gap-3 rounded-lg px-3 text-left text-sm"
                  onClick={model.onClickSetExpanded(category)}
                >
                  <CategoryIcon icon={category.icon} />
                  {category.name}
                </button>
                {children.length > 0 && (
                  <Collapsible.Trigger
                    type="button"
                    aria-label={category.name + (open ? ' yo‘nalishlarini yopish' : ' yo‘nalishlarini ochish')}
                    className="grid size-11 shrink-0 place-items-center rounded-lg"
                  >
                    <ChevronRight
                      aria-hidden="true"
                      className={
                        'size-4 transition-transform motion-reduce:transition-none ' + (open ? 'rotate-90' : '')
                      }
                    />
                  </Collapsible.Trigger>
                )}
              </div>
              {children.length > 0 && (
                <Collapsible.Content className="category-children ml-5 overflow-hidden border-l border-border pl-2">
                  {children.map((child) => (
                    <button
                      key={child.id}
                      type="button"
                      aria-pressed={selected === child.id}
                      onClick={model.onClickChild(child)}
                      className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm hover:bg-accent"
                    >
                      <CategoryIcon icon={child.icon} />
                      {child.name}
                    </button>
                  ))}
                </Collapsible.Content>
              )}
            </Collapsible.Root>
          );
        })}
    </div>
  );
}
