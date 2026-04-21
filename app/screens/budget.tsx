import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import { Alert, FlatList, View } from "react-native";
import {
  Appbar,
  Button,
  Card,
  Dialog,
  Divider,
  IconButton,
  List,
  Portal,
  SegmentedButtons,
  Text,
  TextInput,
} from "react-native-paper";

export default function Budget() {
  const [dialogVisible, setDialogVisible] = useState(false);
  const [formType, setFormType] = useState("out");
  const [formAmount, setFormAmount] = useState("0");
  const [formDescription, setFormDescription] = useState("");
  const [transactions, setTransactions] = useState<any[]>([]);

  async function fetchTransactions() {
    const { data, error } = await supabase
      .from("Transaction")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      Alert.alert("Gagal mengambil transaksi", error.message);
    } else {
      setTransactions(data);
    }
  }

  useEffect(() => {
    fetchTransactions();
  }, []);

  const totalIn = transactions
    .filter((t) => t.type === "in")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalOut = transactions
    .filter((t) => t.type === "out")
    .reduce((sum, t) => sum + t.amount, 0); // map dan looping tapi untuk mengambil amount nya aja

  const saldo = totalIn - totalOut;

  function formatCurrency(amount: number) {
    return amount.toLocaleString("id-ID", {
      style: "currency",
      currency: "IDR",
    });
  }

  async function handleAdd() {
    // 1. Konversi ke number dulu buat validasi yang kuat
    const amountNumber = parseInt(formAmount);

    if (isNaN(amountNumber) || amountNumber <= 0) {
      return Alert.alert(
        "Error",
        "Jumlah harus berupa angka dan lebih besar dari 0",
      );
    }

    if (!formDescription || formDescription.trim() === "") {
      return Alert.alert("Error", "Deskripsi tidak boleh kosong");
    }

    // 2. Proses Insert
    const { error } = await supabase.from("Transaction").insert({
      type: formType,
      amount: amountNumber,
      description: formDescription.trim(), // Trim buat hapus spasi gak penting
    });

    // 3. Cek Error dulu sebelum reset UI
    if (error) {
      console.error("Supabase Error:", error); // Buat debugging kamu di console
      return Alert.alert("Gagal menambahkan transaksi", error.message);
    }

    // 4. Kalau berhasil, baru reset form dan tutup modal
    Alert.alert("Sukses", "Transaksi berhasil dicatat!");
    setFormAmount("0");
    setFormDescription("");
    setFormType("out");
    setDialogVisible(false);

    // Jangan lupa panggil fungsi fetch data kamu di sini
    // supaya list transaksinya langsung update!
  }

  async function handleDelete(id: number) {
    Alert.alert(
      "Confirmation",
      "Are you sure want to delete this transaction?",
      [
        {
          text: "Cancel",
          style: "destructive",
        },
        {
          text: "Delete",
          onPress: async () => {
            const { error } = await supabase
              .from("Transaction")
              .delete()
              .eq("id", id);
            if (error) {
              Alert.alert("Failed to delete transaction", error.message);
            } else {
              fetchTransactions();
            }
          },
        },
      ],
    );
  }

  return (
    <View>
      <Appbar.Header>
        <Appbar.Content title="Budget" />
        <Appbar.Action
          icon="plus"
          onPress={() => {
            setDialogVisible(true);
          }}
        />
      </Appbar.Header>

      <Card style={{ margin: 16 }}>
        <Card.Content>
          <Text variant="labelSmall">Sisa Saldo</Text>
          <Text variant="displaySmall" style={{ color: "green" }}>
            {formatCurrency(saldo)}
          </Text>
          <Divider style={{ marginVertical: 12 }} />
          <View
            style={{ flexDirection: "row", justifyContent: "space-around" }}
          >
            <View style={{ alignItems: "center" }}>
              <Text variant="labelSmall">Pemasukan</Text>
              <Text variant="titleSmall" style={{ color: "green" }}>
                + Rp {formatCurrency(totalIn)}
              </Text>
            </View>
            <View style={{ alignItems: "center" }}>
              <Text variant="labelSmall">Pengeluaran</Text>
              <Text variant="titleSmall" style={{ color: "red" }}>
                - Rp {formatCurrency(totalOut)}
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      <View style={{ marginHorizontal: 16 }}>
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <List.Item
              title={item.description}
              description={new Date(item.created_at).toLocaleString()}
              left={() => (
                <List.Icon
                  icon={
                    item.type === "in" ? "arrow-up-circle" : "arrow-down-circle"
                  }
                  color={item.type === "in" ? "green" : "red"}
                />
              )}
              right={() => (
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Text variant="labelLarge" style={{ color: "red" }}>
                    Rp{item.amount.toLocaleString("id-ID")}
                    {".00"},-
                  </Text>
                  <IconButton
                    icon="delete-outline"
                    size={18}
                    onPress={() => {
                      handleDelete(item.id);
                    }}
                  />
                </View>
              )}
            />
          )}
        />
      </View>
      <Portal>
        <Dialog
          visible={dialogVisible}
          onDismiss={() => {
            setDialogVisible(false);
          }}
        >
          <Dialog.Title>Tambah Transaksi</Dialog.Title>
          <Dialog.Content>
            <SegmentedButtons
              value={formType}
              onValueChange={(v) => {
                setFormType(v);
              }}
              buttons={[
                {
                  value: "in",
                  label: "Pemasukan",
                  icon: "arrow-up-circle",
                },

                {
                  value: "out",
                  label: "Pengeluaran",
                  icon: "arrow-down-circle",
                },
              ]}
              style={{ marginBottom: 16 }}
            />
            <TextInput
              label={"Jumlah (Rp)"}
              keyboardType="numeric"
              value={formAmount}
              onChangeText={(v) => {
                setFormAmount(v);
              }}
              mode="outlined"
              style={{ marginBottom: 12 }}
            />

            <TextInput
              label={"Deskripsi"}
              value={formDescription}
              onChangeText={(v) => {
                setFormDescription(v);
              }}
              mode="outlined"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button
              onPress={() => {
                setDialogVisible(false);
              }}
            >
              Batal
            </Button>
            <Button
              onPress={() => {
                handleAdd();
              }}
              mode="contained"
            >
              Simpan
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}
