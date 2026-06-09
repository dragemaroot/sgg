const routes = [
  {
    name: "login",
    path: "/login",
    component: () => import("pages/auth/Login.vue"),
  },
  {
    path: "/",
    component: () => import("layouts/MainLayout.vue"),
    children: [
      {
        path: "",
        component: () => import("pages/Index.vue"),
      },
      {
        path: "day-record",
        component: () => import("pages/dayRecord/index.vue"),
      },
      {
        path: "reports",
        component: () => import("pages/reports/index.vue"),
      },
      {
        path: "general",
        component: () => import("pages/general/index.vue"),
        meta: {
          permissions: ["admin"],
        },
      },
      {
        path: "users",
        component: () => import("pages/user/index.vue"),
        meta: {
          permissions: ["admin"],
        },
      },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: "/:catchAll(.*)*",
    component: () => import("pages/Error404.vue"),
  },
];

export default routes;
