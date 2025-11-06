'use client'

import { UserButton } from '@clerk/nextjs'
import Image from 'next/image'
import {
    Home,
    LayoutDashboard,
    Users,
    Settings,
    FileText,
    BarChart3,
} from 'lucide-react'

import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarInset,
    SidebarTrigger,
} from '@/components/ui/sidebar'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

const menuItems = [
    {
        title: 'Home',
        icon: Home,
        url: '/',
    },
    {
        title: 'Dashboard',
        icon: LayoutDashboard,
        url: '/dashboard',
    },
    {
        title: 'Users',
        icon: Users,
        url: '/users',
    },
    {
        title: 'Analytics',
        icon: BarChart3,
        url: '/analytics',
    },
    {
        title: 'Reports',
        icon: FileText,
        url: '/reports',
    },
    {
        title: 'Settings',
        icon: Settings,
        url: '/settings',
    },
]

function AppSidebar() {
    return (
        <Sidebar>
            <SidebarHeader className="border-b p-4">
                <div className="flex items-center gap-3">
                    <Image
                        src="/supervity-favicon.png"
                        alt="Supervity Logo"
                        width={32}
                        height={32}
                        className="rounded-md"
                    />
                    <span className="text-lg font-semibold">Supervity</span>
                </div>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Navigation</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {menuItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild>
                                        <a href={item.url}>
                                            <item.icon />
                                            <span>{item.title}</span>
                                        </a>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    )
}

export default function DashboardPage() {
    return (
        <SidebarProvider>
            <div className="flex min-h-screen w-full">
                <AppSidebar />
                <SidebarInset className="flex-1">
                    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-6">
                        <SidebarTrigger />
                        <Separator orientation="vertical" className="h-6" />
                        <h1 className="text-xl font-semibold">Dashboard</h1>
                        <div className="ml-auto">
                            <UserButton />
                        </div>
                    </header>

                    <main className="flex-1 p-6">
                        <div className="mb-8">
                            <h2 className="text-3xl font-bold tracking-tight">Welcome back!</h2>
                            <p className="text-muted-foreground">
                                Here's what's happening with your account today.
                            </p>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Total Revenue</CardTitle>
                                    <CardDescription>Your total revenue this month</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold">$45,231.89</div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        +20.1% from last month
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Active Users</CardTitle>
                                    <CardDescription>Number of active users</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold">2,350</div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        +180 from last month
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Subscriptions</CardTitle>
                                    <CardDescription>Active subscriptions</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold">573</div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        +12.5% from last month
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Conversion Rate</CardTitle>
                                    <CardDescription>Your conversion rate</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold">12.5%</div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        +2.3% from last month
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Total Sales</CardTitle>
                                    <CardDescription>Total sales this quarter</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold">1,234</div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        +19% from last quarter
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Customer Satisfaction</CardTitle>
                                    <CardDescription>Average satisfaction score</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold">4.8/5.0</div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        +0.2 from last month
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="mt-6 grid gap-6 md:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Recent Activity</CardTitle>
                                    <CardDescription>
                                        Your recent activity and updates
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex items-start gap-4">
                                            <div className="h-2 w-2 mt-2 rounded-full bg-blue-500" />
                                            <div className="flex-1">
                                                <p className="text-sm font-medium">New user registered</p>
                                                <p className="text-xs text-muted-foreground">2 minutes ago</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-4">
                                            <div className="h-2 w-2 mt-2 rounded-full bg-green-500" />
                                            <div className="flex-1">
                                                <p className="text-sm font-medium">Payment received</p>
                                                <p className="text-xs text-muted-foreground">15 minutes ago</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-4">
                                            <div className="h-2 w-2 mt-2 rounded-full bg-yellow-500" />
                                            <div className="flex-1">
                                                <p className="text-sm font-medium">New subscription</p>
                                                <p className="text-xs text-muted-foreground">1 hour ago</p>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Quick Stats</CardTitle>
                                    <CardDescription>
                                        Overview of your key metrics
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm">Total Projects</span>
                                            <span className="text-sm font-bold">24</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm">Completed Tasks</span>
                                            <span className="text-sm font-bold">189</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm">Team Members</span>
                                            <span className="text-sm font-bold">12</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm">Avg Response Time</span>
                                            <span className="text-sm font-bold">2.4h</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </main>
                </SidebarInset>
            </div>
        </SidebarProvider>
    )
}

