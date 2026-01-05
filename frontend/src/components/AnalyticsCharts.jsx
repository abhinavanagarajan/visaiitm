import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, PieChart, Pie, Cell } from 'recharts';

const data = [
    { name: '00:00', risk: 12, violations: 2 },
    { name: '04:00', risk: 8, violations: 1 },
    { name: '08:00', risk: 45, violations: 12 },
    { name: '12:00', risk: 85, violations: 24 },
    { name: '16:00', risk: 65, violations: 18 },
    { name: '20:00', risk: 30, violations: 8 },
    { name: '24:00', risk: 15, violations: 3 },
];

const pieData = [
    { name: 'GDPR', value: 400 },
    { name: 'PCI-DSS', value: 300 },
    { name: 'HIPAA', value: 100 },
    { name: 'CCPA', value: 200 },
];
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export const RiskTrendChart = () => (
    <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart
                data={data}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
                <defs>
                    <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorVio" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="risk" stroke="#ef4444" fillOpacity={1} fill="url(#colorRisk)" name="Risk Score" />
                <Area type="monotone" dataKey="violations" stroke="#3b82f6" fillOpacity={1} fill="url(#colorVio)" name="Violations" />
            </AreaChart>
        </ResponsiveContainer>
    </div>
);

export const CompliancePieChart = () => (
    <div className="h-64 w-full flex justify-center">
        <PieChart width={300} height={250}>
            <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
            >
                {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
            </Pie>
            <Tooltip />
            <Legend />
        </PieChart>
    </div>
);
