import { useState } from 'react';
import { cn } from '@/lib/utils';
import { FileText, ChevronRight, ChevronDown, Folder } from 'lucide-react';

interface DocItem {
  id: string;
  title: string;
  children?: DocItem[];
}

interface DocsSidebarProps {
  docs: DocItem[];
  activeId?: string;
  onSelect?: (id: string) => void;
  className?: string;
}

function DocTreeItem({
  item,
  activeId,
  onSelect,
  depth = 0,
}: {
  item: DocItem;
  activeId?: string;
  onSelect?: (id: string) => void;
  depth?: number;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = item.children && item.children.length > 0;
  const isActive = activeId === item.id;

  return (
    <div>
      <button
        onClick={() => {
          if (hasChildren) {
            setIsExpanded(!isExpanded);
          } else {
            onSelect?.(item.id);
          }
        }}
        className={cn(
          'flex items-center gap-2 w-full px-2 py-1.5 text-sm rounded-lg transition-colors',
          isActive
            ? 'bg-primary/10 text-primary'
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800',
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {hasChildren ? (
          isExpanded ? (
            <ChevronDown className="w-4 h-4 shrink-0" />
          ) : (
            <ChevronRight className="w-4 h-4 shrink-0" />
          )
        ) : (
          <FileText className="w-4 h-4 shrink-0" />
        )}

        <span className="truncate">{item.title}</span>
      </button>

      {hasChildren && isExpanded && (
        <div>
          {item.children!.map((child) => (
            <DocTreeItem
              key={child.id}
              item={child}
              activeId={activeId}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function DocsSidebar({
  docs,
  activeId,
  onSelect,
  className,
}: DocsSidebarProps) {
  return (
    <nav className={cn('space-y-1', className)}>
      {docs.map((doc) => (
        <DocTreeItem
          key={doc.id}
          item={doc}
          activeId={activeId}
          onSelect={onSelect}
        />
      ))}
    </nav>
  );
}
