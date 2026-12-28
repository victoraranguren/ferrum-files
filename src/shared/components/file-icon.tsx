import {
  FileArchive,
  FileCode2,
  FileText,
  Film,
  Folder,
  FolderCog,
  Image as ImageIcon,
  Music,
  Package,
  TerminalSquare,
  File as FileGeneric,
} from 'lucide-react';
import type { FileCategory } from '@/shared/types/file-system';
import { CATEGORY_META } from '@/shared/lib/format';

interface FileIconProps {
  isDir: boolean;
  category: FileCategory;
  className?: string;
}

export function FileIcon({ isDir, category, className = 'h-4 w-4' }: FileIconProps) {
  if (isDir) {
    if (category === 'devBuild') {
      return (
        <FolderCog
          className={className}
          style={{ color: CATEGORY_META.devBuild.color }}
          aria-hidden="true"
        />
      );
    }
    return <Folder className={className} style={{ color: '#f59e0b' }} aria-hidden="true" />;
  }

  const color = CATEGORY_META[category].color;

  switch (category) {
    case 'video':
      return <Film className={className} style={{ color }} aria-hidden="true" />;
    case 'image':
      return <ImageIcon className={className} style={{ color }} aria-hidden="true" />;
    case 'audio':
      return <Music className={className} style={{ color }} aria-hidden="true" />;
    case 'document':
      return <FileText className={className} style={{ color }} aria-hidden="true" />;
    case 'code':
      return <FileCode2 className={className} style={{ color }} aria-hidden="true" />;
    case 'devBuild':
      return <Package className={className} style={{ color }} aria-hidden="true" />;
    case 'archive':
      return <FileArchive className={className} style={{ color }} aria-hidden="true" />;
    case 'executable':
      return <TerminalSquare className={className} style={{ color }} aria-hidden="true" />;
    default:
      return <FileGeneric className={className} style={{ color }} aria-hidden="true" />;
  }
}
