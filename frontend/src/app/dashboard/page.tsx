'use client';

import React from 'react';
import TerraShieldMetrics from "@/components/terrashield/TerraShieldMetrics";
import AlertsOverview from "@/components/terrashield/AlertsOverview";
import RiskZonesMap from "@/components/terrashield/RiskZonesMap";
import EnvironmentalDataMap from "@/components/terrashield/EnvironmentalDataMap";
import EnvironmentalDataChart from "@/components/terrashield/EnvironmentalDataChart";
import RecentAlerts from "@/components/terrashield/RecentAlerts";
import GuardiansStatus from "@/components/terrashield/GuardiansStatus";
import TokenInfoWidget from "@/components/auth/TokenInfoWidget";

export default function DashboardPage() {
  return (
    <div className="grid grid-cols-12 gap-4 md:gap-6">
      <div className="col-span-12 space-y-6 xl:col-span-7">
        <TerraShieldMetrics />
        <EnvironmentalDataMap />
      </div>

      <div className="col-span-12 xl:col-span-5">
        <AlertsOverview />
        <TokenInfoWidget />
      </div>

      <div className="col-span-12">
        <EnvironmentalDataChart />
      </div>

      <div className="col-span-12 xl:col-span-5">
        <GuardiansStatus />
      </div>

      <div className="col-span-12 xl:col-span-7">
        <RecentAlerts />
      </div>
    </div>
  );
}