import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import { Alert, FlatList, View } from "react-native";
import {
  Appbar,
  Button,
  Card,
  Dialog,
  Divider,
  List,
  Portal,
  SegmentedButtons,
  Text,
  TextInput,
} from "react-native-paper";


export default function Budget() {
  const [dialogVisible, setDialogVisible] = useState(false);
  const [formType, setFormType] = useState("out");
  const [formAttendance, setFormAttendance] = useState("0");
  const [formName, setFormName] = useState("");
  const [formClass, setFormClass] = useState("");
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
    const attendance = parseInt(formAttendance, 10);

    if (isNaN(attendance) || attendance <= 0) {
      Alert.alert(
        "Kehadiran tidak valid",
        "Masukkan jumlah kehadiran yang benar.",
      );
      return;
    } else if (formName.trim() === "") {
      Alert.alert("Nama kosong", "Masukkan nama siswa.");
      return;
    }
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
                  value: "present",
                  label: "Present",
                  icon: "backpack",
                },

                {
                  value: "absent",
                  label: "Absent",
                  icon: "arrow-down-circle",
                },

                {
                  value: "sick",
                  label: "Sick",
                  icon: "emotion-sad",
                },
              ]}
              style={{ marginBottom: 16 }}
            />
            <TextInput
              label={"Student Name"}
              keyboardType="default"
              value={formName}
              onChangeText={(v) => {
                setFormName(v);
              }}
              mode="outlined"
              style={{ marginBottom: 12 }}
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
