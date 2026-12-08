import type { IUCNCategory } from "@/types";

export interface IUCNBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: IUCNCategory | null | undefined;
  showLabel?: boolean;
}

export function IUCNBadge(props: IUCNBadgeProps) {
  void props;
  return null;
}
