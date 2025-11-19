"use client";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { NextRequest } from "next/server";
import { id } from "zod/locales";

type FormData = {
  name: string;
  email: string;
};

export default function ProfileForm() {
  const form = useForm<FormData>({
    defaultValues: {
      name: "",
      email: "",
    },
  });

  const [users, setUsers] = useState([]);
  const [updateUser, setUpdateUser] = useState<
    (FormData & { id?: number }) | null
  >(null);

  async function fetchUsers() {
    const res = await fetch("/api/users");
    setUsers(await res.json());
  }
  useEffect(() => {
    fetchUsers();
  }, []);

  const onsubmit = async (data: FormData) => {
    console.log("submitted", data);
    // in a real app, call a server action here
    const response = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();
    console.log("Servser Response", result);
    if (response.ok) {
      form.reset(); // clear input fields
      await fetchUsers(); // refresh the users list without reloading the page
    }
  };

  /* delete request */

  async function deleteUser(id: number) {
    try {
      const res = await fetch("/api/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) {
        throw new Error(`Failed: ${res.status} ${res.statusText}`);
      }

      const delResponse = await res.json();
      console.log("Server Response:", delResponse);
    } catch (err) {
      console.error("Error deleting user:", err);
    }
    fetchUsers();
  }
  /* update users data  */

  async function editUser(data: FormData) {
    try {
      if (updateUser?.id) {
        const res = await fetch("/api/users", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: updateUser.id, ...data }),
        });
        setUpdateUser(null);
      }

      form.reset();
      fetchUsers();
    } catch (error: any) {
      console.log("error updating user", error);
    }
  }

  return (
    <div className="flex flex-col h-screen  w-[80%]  items-center m-auto">
      <div className="py-4 text-gray-700 dark:text-gray-300 text-lg font-semibold ">
        Next Prisma Demo Project{" "}
      </div>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((data) => {
            if (updateUser) {
              editUser(data);
            } else {
              onsubmit(data);
            }
          })}
          className="space-y-6"
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Username</FormLabel>
                <FormControl>
                  <input
                    type="text"
                    placeholder="Enter username"
                    {...field}
                    className=" text-gray-700 dark:text-gray-300 text-lg font-semibold w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <input
                    type="email"
                    placeholder="Enter email"
                    {...field}
                    className=" text-gray-700 dark:text-gray-300 text-lg font-semibold  w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full py-4">
            Add New user
          </Button>
        </form>
      </Form>
      {users.map((user: any) => (
        <div
          key={user.id}
          className="flex justify-between items-center my-2 py-2 px-4 border rounded w-full h-24 shadow-lg
          w-full sm:w-80 md:w-96 lg:w-[500px]"
        >
          {/* Left Column: User Info */}
          <div className="flex flex-col justify-center">
            <h2 className="text-gray-800 font-semibold text-lg">{user.name}</h2>
            <p className="text-gray-600 text-sm">{user.email}</p>
          </div>

          {/* Right Column: Buttons Vertical */}
          <div className="flex flex-col justify-center gap-2">
            <Button
              onClick={() => {
                setUpdateUser(user);
                form.setValue("name", user.name);
                form.setValue("email", user.email);
              }}
              className="px-4 py-1 cursor-pointer bg-green-700 text-sm text-white border border-red-500 rounded-md hover:bg-red-50 hover:bg-gay-900 transition"
            >
              Edit
            </Button>
            <Button
              onClick={() => deleteUser(user.id)}
              className="px-4 py-1 cursor-pointer bg-yellow-100 text-sm text-red-600 border border-red-500 rounded-md hover:bg-red-50 dark:hover:bg-gay-900 transition"
            >
              Delete
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
