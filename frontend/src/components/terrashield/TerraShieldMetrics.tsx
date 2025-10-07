'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { coreAPI, alertsAPI, guardiansAPI } from '@/lib/api';

interface MetricCardProps {
  title: string;
  value: string | number;
  change: string;
  changeType: 'positive' | 'negative' | 'neutral';
  icon: React.ReactNode;
  color: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  changeType,
  icon,
  color,
}) => {
  const changeColor = {
    positive: 'text-green-600',
    negative: 'text-red-600',
    neutral: 'text-gray-600',
  }[changeType];

  return (
    <div className="rounded-lg border border-stroke bg-white p-6 shadow-default dark:border-strokedark dark:bg-boxdark">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-black dark:text-white">
            {title}
          </p>
          <p className="text-2xl font-bold text-black dark:text-white">
            {value}
          </p>
          <p className={`text-sm ${changeColor}`}>
            {change}
          </p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-full ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

const TerraShieldMetrics: React.FC = () => {
  const { 
    alerts, 
    guardians, 
    riskZones, 
    loading, 
    setLoading,
    getActiveAlerts,
    getHighRiskZones 
  } = useStore();
  
  const [metrics, setMetrics] = useState({
    totalAlerts: 0,
    activeAlerts: 0,
    totalGuardians: 0,
    activeGuardians: 0,
    riskZones: 0,
    highRiskZones: 0,
    alertsToday: 0,
    confirmedAlerts: 0,
  });

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setLoading('alerts', true);
        setLoading('guardians', true);
        setLoading('riskZones', true);

        const [alertsResponse, guardiansResponse, riskZonesResponse] = await Promise.all([
          alertsAPI.getAlerts(),
          guardiansAPI.getGuardians(),
          coreAPI.getRiskZones(),
        ]);

        const alertsData = alertsResponse.data.results || alertsResponse.data;
        const guardiansData = guardiansResponse.data.results || guardiansResponse.data;
        const riskZonesData = riskZonesResponse.data.results || riskZonesResponse.data;

        const activeAlerts = alertsData.filter((alert: any) => 
          alert.status === 'pending' || alert.status === 'sent' || alert.status === 'confirmed'
        );

        const confirmedAlerts = alertsData.filter((alert: any) => 
          alert.status === 'confirmed'
        );

        const activeGuardians = guardiansData.filter((guardian: any) => 
          guardian.status === 'active'
        );

        const highRiskZones = riskZonesData.filter((zone: any) => 
          zone.risk_level === 'high' || zone.risk_level === 'critical'
        );

        const today = new Date().toISOString().split('T')[0];
        const alertsToday = alertsData.filter((alert: any) => 
          alert.created_at.startsWith(today)
        ).length;

        setMetrics({
          totalAlerts: alertsData.length,
          activeAlerts: activeAlerts.length,
          totalGuardians: guardiansData.length,
          activeGuardians: activeGuardians.length,
          riskZones: riskZonesData.length,
          highRiskZones: highRiskZones.length,
          alertsToday,
          confirmedAlerts: confirmedAlerts.length,
        });

      } catch (error) {
        console.error('Error fetching metrics:', error);
      } finally {
        setLoading('alerts', false);
        setLoading('guardians', false);
        setLoading('riskZones', false);
      }
    };

    fetchMetrics();
  }, [setLoading]);

  const metricsData = [
    {
      title: 'Alertes Actives',
      value: metrics.activeAlerts,
      change: `${metrics.alertsToday} aujourd'hui`,
      changeType: 'neutral' as const,
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      ),
      color: 'bg-red-500',
    },
    {
      title: 'Guardians Actifs',
      value: metrics.activeGuardians,
      change: `${metrics.totalGuardians} total`,
      changeType: 'positive' as const,
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      color: 'bg-blue-500',
    },
    {
      title: 'Zones à Risque',
      value: metrics.highRiskZones,
      change: `${metrics.riskZones} total`,
      changeType: 'negative' as const,
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
      ),
      color: 'bg-orange-500',
    },
    {
      title: 'Alertes Confirmées',
      value: metrics.confirmedAlerts,
      change: `${((metrics.confirmedAlerts / Math.max(metrics.totalAlerts, 1)) * 100).toFixed(1)}% taux`,
      changeType: 'positive' as const,
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-green-500',
    },
  ];

  if (loading.alerts || loading.guardians || loading.riskZones) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-lg border border-stroke bg-white p-6 shadow-default dark:border-strokedark dark:bg-boxdark animate-pulse">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-24"></div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
                <div className="h-3 bg-gray-200 rounded w-20"></div>
              </div>
              <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {metricsData.map((metric, index) => (
        <MetricCard key={index} {...metric} />
      ))}
    </div>
  );
};

export default TerraShieldMetrics;
