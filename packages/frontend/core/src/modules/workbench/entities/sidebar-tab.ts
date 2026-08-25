import { Entity } from '@omnigraph/infra';

export class SidebarTab extends Entity<{ id: string }> {
  readonly id = this.props.id;
}
