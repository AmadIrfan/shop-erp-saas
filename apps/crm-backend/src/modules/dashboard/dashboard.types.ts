import { ObjectType, Field, Int } from "@nestjs/graphql";

@ObjectType()
export class DashboardMetricsResult {
  @Field(() => Int)
  totalProducts!: number;

  @Field(() => Int)
  lowStockCount!: number;

  @Field(() => Int)
  totalCategories!: number;

  @Field(() => Int)
  todayOrdersCount!: number;

  @Field()
  todayRevenue!: string;

  @Field(() => Int)
  totalCustomers!: number;

  @Field()
  totalKhataBalance!: string;

  @Field(() => Int)
  godownCount!: number;

  @Field(() => Int)
  activeHotkeysCount!: number;

  @Field()
  isPrinterConnected!: boolean;

  @Field()
  isBackupConfigured!: boolean;

  @Field(() => Int)
  unreadMessagesCount!: number;
}

@ObjectType()
export class DashboardTileResult {
  @Field({ nullable: true })
  id?: string;

  @Field({ nullable: true })
  tileCode?: string;

  @Field()
  title!: string;

  @Field(() => String, { nullable: true })
  subtitle?: string | null;

  @Field()
  icon!: string;

  @Field()
  color!: string;

  @Field()
  size!: string;

  @Field(() => Int, { nullable: true })
  colSpan?: number | null;

  @Field(() => Int, { nullable: true })
  rowSpan?: number | null;

  @Field()
  route!: string;

  @Field(() => String, { nullable: true })
  metricKey?: string | null;

  @Field(() => String, { nullable: true })
  badgeType?: string | null;

  @Field(() => String, { nullable: true })
  hotkey?: string | null;
}
