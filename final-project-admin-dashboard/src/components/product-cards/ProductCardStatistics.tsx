"use client";

import { Card, Col, Row, Statistic } from "antd";

interface ProductCardStatisticsProps {
  stats: {
    total: number;
    activeProducts: number;
    withPrice: number;
  };
}

export function ProductCardStatistics({ stats }: ProductCardStatisticsProps) {
  return (
    <Row gutter={16} style={{ marginBottom: 16 }}>
      <Col span={8}>
        <Card>
          <Statistic title="Total Products" value={stats.total} />
        </Card>
      </Col>
      <Col span={8}>
        <Card>
          <Statistic title="Active Products" value={stats.activeProducts} />
        </Card>
      </Col>
      <Col span={8}>
        <Card>
          <Statistic title="Products with Price" value={stats.withPrice} />
        </Card>
      </Col>
    </Row>
  );
}
