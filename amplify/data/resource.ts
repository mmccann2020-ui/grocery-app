import { type ClientSchema, a, defineData } from "@aws-amplify/backend";

const schema = a.schema({
  GroceryItem: a
    .model({
      name: a.string().required(),
      quantity: a.string().required(),
      category: a.string().required(),
      price: a.float(),
      checked: a.boolean().required(),
      dateAdded: a.datetime().required(),
    })
    .authorization((allow) => [allow.owner()]),

  Recipe: a
    .model({
      name: a.string().required(),
      servings: a.integer().required(),
      notes: a.string(),
      ingredients: a.json().required(),
    })
    .authorization((allow) => [allow.owner()]),

  MealPlanEntry: a
    .model({
      date: a.string().required(),
      meal: a.string().required(),
      recipeId: a.string().required(),
    })
    .authorization((allow) => [allow.owner()]),

  BudgetSettings: a
    .model({
      budget: a.float().required(),
    })
    .authorization((allow) => [allow.owner()]),

  PriceEntry: a
    .model({
      itemName: a.string().required(),
      price: a.float().required(),
      date: a.string().required(),
    })
    .authorization((allow) => [allow.owner()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "userPool",
  },
});
