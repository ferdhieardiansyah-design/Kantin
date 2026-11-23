import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  View,
} from "react-native";

import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";

type Order = {
  id: number;
  menu_name: string;
  canteen: string;
  quantity: number;
  price: number;
  status: string;
};

export default function OrdersScreen() {
  const { user, signOut } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setError(null);
    const { data, error: queryError } = await supabase
      .from("orders")
      .select("id, menu_name, canteen, quantity, price, status")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (queryError) setError(queryError.message);
    else setOrders((data ?? []) as Order[]);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void supabase
      .from("orders")
      .select("id, menu_name, canteen, quantity, price, status")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) setError(queryError.message);
        else setOrders((data ?? []) as Order[]);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const refresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const deleteOrder = (order: Order) => {
    Alert.alert("Hapus pesanan", `Hapus ${order.menu_name}?`, [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          setOrders((current) => current.filter((item) => item.id !== order.id));
          const { error: deleteError } = await supabase
            .from("orders")
            .delete()
            .eq("id", order.id);
          if (deleteError) {
            await loadOrders();
            Alert.alert("Gagal menghapus", deleteError.message);
          }
        },
      },
    ]);
  };

  const completeOrder = async (order: Order) => {
    const nextStatus = order.status === "selesai" ? "diproses" : "selesai";
    setOrders((current) =>
      current.map((item) => item.id === order.id ? { ...item, status: nextStatus } : item),
    );
    const { error: updateError } = await supabase
      .from("orders")
      .update({ status: nextStatus })
      .eq("id", order.id);
    if (updateError) {
      await loadOrders();
      Alert.alert("Gagal memperbarui", updateError.message);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F8F9FA", paddingHorizontal: 16 }}>
      <View style={{ paddingTop: 52, paddingBottom: 16, flexDirection: "row", justifyContent: "space-between" }}>
        <View>
          <Text style={{ fontSize: 22, fontWeight: "800", color: "#00B14F" }}>Pesanan Saya</Text>
          <Text style={{ color: "#6B7280" }}>{user?.email}</Text>
        </View>
        <Pressable onPress={() => signOut()} style={{ padding: 10 }}>
          <Text style={{ color: "#EF4444", fontWeight: "700" }}>Keluar</Text>
        </Pressable>
      </View>

      <FlatList
          data={orders}
          keyExtractor={(item) => String(item.id)}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
          ListEmptyComponent={
            <View style={{ alignItems: "center", marginTop: 48 }}>
              <Text style={{ color: "#6B7280" }}>
                {error ?? "Belum ada pesanan."}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={{ backgroundColor: "#FFFFFF", borderRadius: 12, padding: 16, marginBottom: 12 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#1F2937" }}>{item.menu_name}</Text>
              <Text style={{ color: "#6B7280", marginTop: 4 }}>{item.canteen}</Text>
              <Text style={{ marginTop: 8, fontWeight: "600" }}>
                {item.quantity}x · Rp {(item.price * item.quantity).toLocaleString("id-ID")} · {item.status}
              </Text>
              <View style={{ flexDirection: "row", gap: 16, marginTop: 12 }}>
                <Pressable onPress={() => completeOrder(item)}>
                  <Text style={{ color: "#2563EB", fontWeight: "700" }}>
                    {item.status === "selesai" ? "Proses lagi" : "Selesai"}
                  </Text>
                </Pressable>
                <Pressable onPress={() => deleteOrder(item)}>
                  <Text style={{ color: "#EF4444", fontWeight: "700" }}>Hapus</Text>
                </Pressable>
              </View>
            </View>
          )}
        />
    </View>
  );
}
