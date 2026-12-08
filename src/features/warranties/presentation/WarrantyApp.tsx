import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  submitClaim,
  addEvidence,
  addContact,
  answerContact,
  categoryLabel,
  resolveClaim,
  WarrantyCase,
  ProductCategory,
  EvidenceKind,
  evidenceLabel,
  prepareClaim,
  statusLabel,
  toggleEvidence,
} from "../domain/models";
import { WarrantyCaseStore } from "./store";

type Screen =
  | { name: "home" }
  | { name: "form" }
  | { name: "detail"; id: string }
  | { name: "itemForm"; id: string }
  | { name: "receive"; id: string }
  | { name: "insights" };

const colors = {
  ink: "#182A37",
  navy: "#214A60",
  teal: "#2F7C78",
  mint: "#DCECE7",
  sand: "#F5EFE3",
  paper: "#FFFCF6",
  amber: "#D99035",
  coral: "#B9584C",
  muted: "#60717A",
  white: "#FFFFFF",
  border: "#D4DDD9",
};

const areas: ProductCategory[] = ["appliance", "electronics", "tool", "other"];
const kinds: EvidenceKind[] = ["receipt", "warranty", "product"];

export function WarrantyApp({
  store,
  endpoint,
}: {
  store: WarrantyCaseStore;
  endpoint: string;
}) {
  const [, render] = useState(0);
  const [stack, setStack] = useState<Screen[]>([{ name: "home" }]);
  const screen = stack[stack.length - 1] ?? { name: "home" as const };

  useEffect(() => store.subscribe(() => render((value) => value + 1)), [store]);
  useEffect(() => {
    void store.refresh();
  }, [store]);

  const push = (next: Screen) => setStack((value) => [...value, next]);
  const back = () =>
    setStack((value) => (value.length > 1 ? value.slice(0, -1) : value));
  const home = () => setStack([{ name: "home" }]);

  return (
    <SafeAreaView style={styles.safe}>
      {screen.name === "home" && (
        <Home store={store} endpoint={endpoint} push={push} />
      )}
      {screen.name === "form" && (
        <WarrantyCaseForm
          onBack={back}
          onSave={async (value) => {
            if (await store.save(value)) home();
          }}
        />
      )}
      {screen.name === "detail" && (
        <Detail
          store={store}
          id={screen.id}
          push={push}
          onBack={back}
          onDeleted={home}
        />
      )}
      {screen.name === "itemForm" && (
        <ItemForm
          onBack={back}
          onSave={async (item) => {
            const current = store.byId(screen.id);
            if (current && (await store.save(addEvidence(current, item))))
              back();
          }}
        />
      )}
      {screen.name === "receive" && (
        <Receive store={store} id={screen.id} onBack={back} onAccepted={back} />
      )}
      {screen.name === "insights" && <Insights store={store} onBack={back} />}
    </SafeAreaView>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  return (
    <View style={[styles.shell, { width: Math.min(width, 820) }]}>
      {children}
    </View>
  );
}

function Header({
  title,
  onBack,
  action,
}: {
  title: string;
  onBack?: () => void;
  action?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          onPress={onBack}
          style={styles.back}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>
      ) : (
        <View style={styles.headerSpace} />
      )}
      <Text numberOfLines={1} style={styles.headerTitle}>
        {title}
      </Text>
      {action ?? <View style={styles.headerSpace} />}
    </View>
  );
}

function Button({
  label,
  onPress,
  secondary = false,
  danger = false,
  disabled = false,
  testID,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  danger?: boolean;
  disabled?: boolean;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        secondary && styles.buttonSecondary,
        danger && styles.buttonDanger,
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[styles.buttonText, secondary && styles.buttonSecondaryText]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  error,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  error?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multiline}
        style={[
          styles.input,
          multiline && styles.multiline,
          error && styles.inputError,
        ]}
      />
      {error ? (
        <Text accessibilityRole="alert" style={styles.errorText}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

function Chip<T extends string>({
  value,
  selected,
  label,
  onPress,
}: {
  value: T;
  selected: boolean;
  label: string;
  onPress: (value: T) => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={() => onPress(value)}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

function Empty({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>↔</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {action}
    </View>
  );
}

function Home({
  store,
  endpoint,
  push,
}: {
  store: WarrantyCaseStore;
  endpoint: string;
  push: (screen: Screen) => void;
}) {
  const values = store.sorted();
  return (
    <View style={styles.flex}>
      <Header
        title="Garantía a Mano"
        action={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ver resumen"
            onPress={() => push({ name: "insights" })}
          >
            <Text style={styles.headerAction}>Resumen</Text>
          </Pressable>
        }
      />
      <Shell>
        {store.loading && values.length === 0 ? (
          <ActivityIndicator
            accessibilityLabel="Cargando expedientes"
            style={styles.loader}
            color={colors.teal}
          />
        ) : store.error && values.length === 0 ? (
          <Empty
            title="No pudimos abrir tus expedientes"
            body={`${store.error}\n${endpoint}`}
            action={
              <Button label="Reintentar" onPress={() => void store.refresh()} />
            }
          />
        ) : values.length === 0 ? (
          <Empty
            title="Tus garantías, a mano"
            body="Registra un producto con datos sintéticos y prepara su expediente antes de contactar al proveedor."
            action={
              <Button
                label="Crear primer expediente"
                onPress={() => push({ name: "form" })}
              />
            }
          />
        ) : (
          <ScrollView contentContainerStyle={styles.list}>
            <View style={styles.hero}>
              <Text style={styles.eyebrowLight}>EVIDENCIA ORDENADA</Text>
              <Text style={styles.heroTitle}>
                {store.pendingCount()} expedientes activos
              </Text>
              <Text style={styles.heroBody}>
                Reúne, contacta y registra cada resultado.
              </Text>
            </View>
            {values.map((value) => (
              <Pressable
                key={value.id}
                accessibilityRole="button"
                accessibilityLabel={`Abrir ${value.title}, ${statusLabel(value.status)}`}
                onPress={() => push({ name: "detail", id: value.id })}
                style={styles.card}
              >
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle}>{value.title}</Text>
                  <Status value={value.status} />
                </View>
                <Text style={styles.cardRoute}>
                  {value.seller} → {value.provider}
                </Text>
                <Text numberOfLines={2} style={styles.cardBody}>
                  {value.summary}
                </Text>
                <View style={styles.metaRow}>
                  <Text style={styles.meta}>
                    {categoryLabel(value.category)}
                  </Text>
                  <Text style={styles.meta}>
                    {value.evidence.filter((item) => item.confirmed).length}/
                    {value.evidence.length} confirmados
                  </Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </Shell>
      <View style={styles.floatingWrap}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Crear expediente"
          onPress={() => push({ name: "form" })}
          style={styles.floating}
        >
          <Text style={styles.floatingText}>＋ Crear expediente</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Status({ value }: { value: WarrantyCase["status"] }) {
  const color =
    value === "resolved"
      ? colors.teal
      : value === "prepared"
        ? colors.amber
        : colors.navy;
  return (
    <Text style={[styles.status, { backgroundColor: color }]}>
      {statusLabel(value)}
    </Text>
  );
}

function WarrantyCaseForm({
  onBack,
  onSave,
}: {
  onBack: () => void;
  onSave: (value: WarrantyCase) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [seller, setFrom] = useState("");
  const [provider, setTo] = useState("");
  const [summary, setSummary] = useState("");
  const [coverage, setCoverage] = useState("2027-12-08");
  const [category, setArea] = useState<ProductCategory>("electronics");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Escribe un nombre para el expediente.";
    if (!seller.trim()) next.seller = "Indica la tienda o vendedor.";
    if (!provider.trim()) next.provider = "Indica quién ofrece la garantía.";
    if (!summary.trim()) next.summary = "Describe el producto o problema.";
    if (Number.isNaN(Date.parse(coverage))) next.coverage = "Usa AAAA-MM-DD.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setBusy(true);
    const now = new Date();
    await onSave({
      id: `warranty-${Date.now()}`,
      title: title.trim(),
      seller: seller.trim(),
      provider: provider.trim(),
      summary: summary.trim(),
      category,
      createdAt: now.toISOString(),
      coverageEndsAt: new Date(`${coverage}T12:00:00.000Z`).toISOString(),
      status: "draft",
      evidence: [],
      contacts: [],
    });
    setBusy(false);
  };

  return (
    <View style={styles.flex}>
      <Header title="Nuevo expediente" onBack={onBack} />
      <Shell>
        <ScrollView
          contentContainerStyle={styles.form}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.formTitle}>Registra lo esencial</Text>
          <Text style={styles.formIntro}>
            Conserva datos escritos para preparar un reclamo sin guardar fotos,
            archivos ni información real en esta demostración.
          </Text>
          <Field
            label="Producto"
            value={title}
            onChangeText={setTitle}
            placeholder="Ej. Licuadora de demostración"
            error={errors.title}
          />
          <Text style={styles.label}>Categoría</Text>
          <View accessibilityRole="radiogroup" style={styles.chipRow}>
            {areas.map((value) => (
              <Chip
                key={value}
                value={value}
                label={categoryLabel(value)}
                selected={category === value}
                onPress={setArea}
              />
            ))}
          </View>
          <Field
            label="Tienda o vendedor"
            value={seller}
            onChangeText={setFrom}
            placeholder="Nombre comercial de demostración"
            error={errors.seller}
          />
          <Field
            label="Proveedor de garantía"
            value={provider}
            onChangeText={setTo}
            placeholder="Fabricante o tienda"
            error={errors.provider}
          />
          <Field
            label="Modelo, serie o problema"
            value={summary}
            onChangeText={setSummary}
            multiline
            placeholder="Datos escritos necesarios para identificar el producto"
            error={errors.summary}
          />
          <Field
            label="Cobertura hasta (AAAA-MM-DD)"
            value={coverage}
            onChangeText={setCoverage}
            placeholder="2027-12-08"
            error={errors.coverage}
          />
          <Button
            testID="save-warranty"
            label={busy ? "Guardando…" : "Guardar borrador"}
            disabled={busy}
            onPress={() => void submit()}
          />
        </ScrollView>
      </Shell>
    </View>
  );
}

function Detail({
  store,
  id,
  push,
  onBack,
  onDeleted,
}: {
  store: WarrantyCaseStore;
  id: string;
  push: (screen: Screen) => void;
  onBack: () => void;
  onDeleted: () => void;
}) {
  const value = store.byId(id);
  if (!value)
    return (
      <Empty
        title="El expediente ya no está disponible"
        body="Regresa al inicio para continuar."
        action={<Button label="Volver" onPress={onBack} />}
      />
    );
  const act = async (operation: () => WarrantyCase) => {
    try {
      await store.save(operation());
    } catch (error) {
      Alert.alert(
        "No se pudo continuar",
        error instanceof Error ? error.message : "Error inesperado",
      );
    }
  };
  return (
    <View style={styles.flex}>
      <Header title={value.title} onBack={onBack} />
      <Shell>
        <ScrollView contentContainerStyle={styles.detail}>
          <View style={styles.detailHero}>
            <View style={styles.cardTop}>
              <Text style={styles.eyebrowLight}>
                {categoryLabel(value.category).toUpperCase()}
              </Text>
              <Status value={value.status} />
            </View>
            <Text style={styles.route}>
              {value.seller} · {value.provider}
            </Text>
            <Text style={styles.detailSummary}>
              Cobertura ingresada hasta {value.coverageEndsAt.slice(0, 10)}
            </Text>
            <Text style={styles.detailSummary}>{value.summary}</Text>
          </View>
          <SectionTitle
            title="Evidencias del expediente"
            action="Añadir"
            onPress={() => push({ name: "itemForm", id })}
          />
          {value.evidence.length === 0 ? (
            <InlineEmpty text="Añade comprobante, cobertura o identificación del producto." />
          ) : (
            value.evidence.map((item) => (
              <Pressable
                key={item.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.confirmed }}
                accessibilityLabel={`${evidenceLabel(item.kind)}: ${item.title}`}
                onPress={() => void act(() => toggleEvidence(value, item.id))}
                style={styles.item}
              >
                <Text
                  style={[
                    styles.checkbox,
                    item.confirmed && styles.checkboxDone,
                  ]}
                >
                  {item.confirmed ? "✓" : ""}
                </Text>
                <View style={styles.itemBody}>
                  <Text style={styles.itemKind}>
                    {evidenceLabel(item.kind)}
                  </Text>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemDetail}>{item.detail}</Text>
                </View>
              </Pressable>
            ))
          )}
          <SectionTitle
            title="Contactos"
            action="Registrar"
            onPress={() => push({ name: "receive", id })}
          />
          {value.contacts.length === 0 ? (
            <InlineEmpty text="No hay contactos todavía." />
          ) : (
            value.contacts.map((question) => (
              <View key={question.id} style={styles.question}>
                <Text style={styles.itemTitle}>{question.prompt}</Text>
                <Text style={styles.itemDetail}>
                  {question.answer || "Pendiente de respuesta"}
                </Text>
              </View>
            ))
          )}
          {value.status === "draft" ? (
            <Button
              label="Preparar reclamo"
              onPress={() => void act(() => prepareClaim(value))}
            />
          ) : null}
          {value.status === "prepared" ? (
            <Button
              label="Revisar y enviar"
              onPress={() => push({ name: "receive", id })}
            />
          ) : null}
          {value.status === "submitted" ? (
            <Button
              label="Resolver expediente"
              onPress={() => void act(() => resolveClaim(value))}
            />
          ) : null}
          <Button
            secondary
            danger
            label="Eliminar expediente"
            onPress={() =>
              Alert.alert(
                "¿Eliminar expediente?",
                "Se retirará del sandbox local.",
                [
                  { text: "Cancelar", style: "cancel" },
                  {
                    text: "Eliminar",
                    style: "destructive",
                    onPress: () =>
                      void store.remove(id).then((ok) => ok && onDeleted()),
                  },
                ],
              )
            }
          />
        </ScrollView>
      </Shell>
    </View>
  );
}

function SectionTitle({
  title,
  action,
  onPress,
}: {
  title: string;
  action: string;
  onPress: () => void;
}) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Pressable accessibilityRole="button" onPress={onPress}>
        <Text style={styles.sectionAction}>＋ {action}</Text>
      </Pressable>
    </View>
  );
}

function InlineEmpty({ text }: { text: string }) {
  return (
    <View style={styles.inlineEmpty}>
      <Text style={styles.inlineEmptyText}>{text}</Text>
    </View>
  );
}

function ItemForm({
  onBack,
  onSave,
}: {
  onBack: () => void;
  onSave: (item: WarrantyCase["evidence"][number]) => Promise<void>;
}) {
  const [kind, setKind] = useState<EvidenceKind>("receipt");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [error, setError] = useState("");
  return (
    <View style={styles.flex}>
      <Header title="Añadir evidencia" onBack={onBack} />
      <Shell>
        <ScrollView contentContainerStyle={styles.form}>
          <Text style={styles.formTitle}>Haz visible lo importante</Text>
          <Text style={styles.label}>Tipo de información</Text>
          <View style={styles.chipRow}>
            {kinds.map((value) => (
              <Chip
                key={value}
                value={value}
                label={evidenceLabel(value)}
                selected={kind === value}
                onPress={setKind}
              />
            ))}
          </View>
          <Field
            label="Título"
            value={title}
            onChangeText={setTitle}
            error={error}
            placeholder="Ej. Número de comprobante"
          />
          <Field
            label="Detalle"
            value={detail}
            onChangeText={setDetail}
            multiline
            placeholder="Describe el dato sin adjuntar documentos reales"
          />
          <Button
            label="Guardar evidencia"
            onPress={() => {
              if (!title.trim()) {
                setError("Escribe un título.");
                return;
              }
              void onSave({
                id: `item-${Date.now()}`,
                kind,
                title: title.trim(),
                detail: detail.trim(),
                confirmed: false,
              });
            }}
          />
        </ScrollView>
      </Shell>
    </View>
  );
}

function Receive({
  store,
  id,
  onBack,
  onAccepted,
}: {
  store: WarrantyCaseStore;
  id: string;
  onBack: () => void;
  onAccepted: () => void;
}) {
  const value = store.byId(id);
  const [prompt, setPrompt] = useState("");
  const [note, setNote] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  if (!value)
    return (
      <Empty
        title="Expediente no disponible"
        body="Regresa al inicio."
        action={<Button label="Volver" onPress={onBack} />}
      />
    );
  const saveAnswer = async (questionId: string) => {
    const answer = answers[questionId] ?? "";
    if (!answer.trim()) return;
    await store.save(answerContact(value, questionId, answer));
  };
  const accept = async () => {
    try {
      if (await store.save(submitClaim(value, note))) onAccepted();
    } catch (error) {
      Alert.alert(
        "Falta contexto",
        error instanceof Error ? error.message : "Error inesperado",
      );
    }
  };
  return (
    <View style={styles.flex}>
      <Header title="Contactos del reclamo" onBack={onBack} />
      <Shell>
        <ScrollView
          contentContainerStyle={styles.form}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.formTitle}>Registra cada contacto</Text>
          <Text style={styles.formIntro}>
            Anota qué canal usaste y qué respondió el proveedor. No ingreses
            teléfonos, correos ni datos personales reales en la demo.
          </Text>
          {value.contacts.map((question) => (
            <View key={question.id} style={styles.answerCard}>
              <Text style={styles.itemTitle}>{question.prompt}</Text>
              {question.answer ? (
                <Text style={styles.answer}>{question.answer}</Text>
              ) : (
                <>
                  <Field
                    label="Respuesta"
                    value={answers[question.id] ?? ""}
                    onChangeText={(text) =>
                      setAnswers((current) => ({
                        ...current,
                        [question.id]: text,
                      }))
                    }
                    multiline
                  />
                  <Button
                    secondary
                    label="Guardar respuesta"
                    onPress={() => void saveAnswer(question.id)}
                  />
                </>
              )}
            </View>
          ))}
          <Field
            label="Nuevo contacto"
            value={prompt}
            onChangeText={setPrompt}
            placeholder="Ej. Chat del 8 dic: solicité reparación"
          />
          <Button
            secondary
            label="Añadir contacto"
            onPress={() => {
              try {
                void store
                  .save(addContact(value, prompt))
                  .then((ok) => ok && setPrompt(""));
              } catch (error) {
                Alert.alert(
                  "Contacto incompleto",
                  error instanceof Error ? error.message : "Error inesperado",
                );
              }
            }}
          />
          {value.status === "prepared" ? (
            <>
              <Field
                label="Constancia o respuesta (opcional)"
                value={note}
                onChangeText={setNote}
                multiline
              />
              <Button
                label="Registrar envío del reclamo"
                onPress={() => void accept()}
              />
            </>
          ) : (
            <InlineEmpty text="Marca el expediente como listo desde la ficha antes de enviarlo." />
          )}
        </ScrollView>
      </Shell>
    </View>
  );
}

function Insights({
  store,
  onBack,
}: {
  store: WarrantyCaseStore;
  onBack: () => void;
}) {
  const closed = store.warranties.filter(
    (item) => item.status === "resolved",
  ).length;
  const pendingQuestions = store.warranties
    .flatMap((item) => item.contacts)
    .filter((item) => !item.answer).length;
  const byArea = useMemo(
    () =>
      areas
        .map((category) => ({
          category,
          count: store.warranties.filter((item) => item.category === category)
            .length,
        }))
        .filter((item) => item.count > 0),
    [store.warranties],
  );
  return (
    <View style={styles.flex}>
      <Header title="Resumen" onBack={onBack} />
      <Shell>
        <ScrollView contentContainerStyle={styles.detail}>
          <View style={styles.metrics}>
            <Metric value={`${store.warranties.length}`} label="expedientes" />
            <Metric value={`${closed}`} label="resueltos" />
            <Metric
              value={`${pendingQuestions}`}
              label="contactos pendientes"
            />
          </View>
          <Text style={styles.sectionTitle}>Categorías activas</Text>
          {byArea.length === 0 ? (
            <InlineEmpty text="No hay información para resumir." />
          ) : (
            byArea.map((item) => (
              <View key={item.category} style={styles.barRow}>
                <Text style={styles.barLabel}>
                  {categoryLabel(item.category)}
                </Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${Math.max(15, (item.count / store.warranties.length) * 100)}%`,
                      },
                    ]}
                  />
                </View>
                <Text>{item.count}</Text>
              </View>
            ))
          )}
          <View style={styles.note}>
            <Text style={styles.noteTitle}>
              Un expediente claro reduce búsquedas
            </Text>
            <Text style={styles.noteBody}>
              Guarda recibo y garantía fuera de esta demo y registra contactos y
              promesas por escrito. La app organiza; no interpreta cobertura ni
              ofrece asesoría legal.
            </Text>
          </View>
        </ScrollView>
      </Shell>
    </View>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <View
      accessible
      accessibilityLabel={`${value} ${label}`}
      style={styles.metric}
    >
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  flex: { flex: 1 },
  shell: { flex: 1, alignSelf: "center" },
  header: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.paper,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: "800",
    color: colors.ink,
    textAlign: "center",
  },
  headerSpace: { width: 58 },
  back: { width: 58, minHeight: 44, justifyContent: "center" },
  backText: { fontSize: 40, color: colors.navy, lineHeight: 42 },
  headerAction: { color: colors.teal, fontWeight: "800", paddingVertical: 12 },
  loader: { flex: 1 },
  list: { padding: 18, paddingBottom: 110, gap: 12 },
  hero: {
    backgroundColor: colors.navy,
    padding: 22,
    borderRadius: 22,
    marginBottom: 4,
  },
  eyebrowLight: {
    color: "#CFE4E1",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  heroTitle: {
    color: colors.white,
    fontSize: 28,
    fontWeight: "900",
    marginTop: 8,
  },
  heroBody: { color: "#DAE8ED", marginTop: 6, fontSize: 15 },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 17,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    alignItems: "flex-start",
  },
  cardTitle: { color: colors.ink, fontWeight: "800", fontSize: 18, flex: 1 },
  status: {
    overflow: "hidden",
    color: colors.white,
    fontSize: 11,
    fontWeight: "800",
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  cardRoute: { color: colors.teal, fontWeight: "800", marginTop: 8 },
  cardBody: { color: colors.muted, marginTop: 7, lineHeight: 20 },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },
  meta: { color: colors.muted, fontSize: 12 },
  floatingWrap: {
    position: "absolute",
    bottom: 18,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  floating: {
    backgroundColor: colors.teal,
    borderRadius: 28,
    paddingHorizontal: 23,
    paddingVertical: 15,
    elevation: 4,
  },
  floatingText: { color: colors.white, fontWeight: "900" },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  emptyIcon: { fontSize: 64, color: colors.teal },
  emptyTitle: {
    color: colors.ink,
    fontWeight: "900",
    fontSize: 24,
    textAlign: "center",
    marginTop: 12,
  },
  emptyBody: {
    color: colors.muted,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 9,
    marginBottom: 22,
  },
  form: { padding: 20, paddingBottom: 48 },
  formTitle: { color: colors.ink, fontSize: 28, fontWeight: "900" },
  formIntro: {
    color: colors.muted,
    lineHeight: 21,
    marginTop: 7,
    marginBottom: 22,
  },
  field: { marginBottom: 16 },
  label: { color: colors.ink, fontWeight: "800", marginBottom: 7 },
  input: {
    minHeight: 50,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    color: colors.ink,
  },
  multiline: { minHeight: 105, paddingTop: 13, textAlignVertical: "top" },
  inputError: { borderColor: colors.coral },
  errorText: { color: colors.coral, marginTop: 5 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 9,
    backgroundColor: colors.white,
  },
  chipSelected: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { color: colors.ink, fontWeight: "700" },
  chipTextSelected: { color: colors.white },
  button: {
    minHeight: 50,
    backgroundColor: colors.teal,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    marginTop: 8,
  },
  buttonSecondary: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.teal,
  },
  buttonDanger: { borderColor: colors.coral },
  buttonText: { color: colors.white, fontWeight: "900" },
  buttonSecondaryText: { color: colors.teal },
  disabled: { opacity: 0.48 },
  detail: { padding: 18, paddingBottom: 50, gap: 12 },
  detailHero: { backgroundColor: colors.navy, borderRadius: 22, padding: 22 },
  route: {
    color: colors.white,
    fontWeight: "900",
    fontSize: 23,
    marginTop: 18,
  },
  detailSummary: { color: "#DAE8ED", lineHeight: 21, marginTop: 10 },
  sectionRow: { flexDirection: "row", alignItems: "center", marginTop: 14 },
  sectionTitle: { flex: 1, color: colors.ink, fontWeight: "900", fontSize: 20 },
  sectionAction: { color: colors.teal, fontWeight: "800", padding: 10 },
  inlineEmpty: { backgroundColor: colors.sand, borderRadius: 14, padding: 17 },
  inlineEmptyText: { color: colors.muted },
  item: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 15,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    gap: 12,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderWidth: 2,
    borderColor: colors.teal,
    borderRadius: 8,
    textAlign: "center",
    lineHeight: 24,
    color: colors.white,
    fontWeight: "900",
  },
  checkboxDone: { backgroundColor: colors.teal },
  itemBody: { flex: 1 },
  itemKind: {
    color: colors.amber,
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  itemTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 3,
  },
  itemDetail: { color: colors.muted, marginTop: 4, lineHeight: 19 },
  question: { backgroundColor: colors.mint, borderRadius: 14, padding: 15 },
  answerCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    padding: 16,
    marginBottom: 12,
  },
  answer: { color: colors.teal, marginTop: 8, lineHeight: 20 },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metric: {
    backgroundColor: colors.navy,
    borderRadius: 16,
    padding: 16,
    width: 145,
    minHeight: 105,
  },
  metricValue: { color: colors.white, fontSize: 29, fontWeight: "900" },
  metricLabel: { color: "#CFE4E1", marginTop: 4 },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: colors.white,
    padding: 14,
    borderRadius: 13,
  },
  barLabel: { width: 90, color: colors.ink, fontWeight: "700" },
  barTrack: {
    flex: 1,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.mint,
    overflow: "hidden",
  },
  barFill: { height: 9, backgroundColor: colors.teal },
  note: {
    backgroundColor: colors.sand,
    borderLeftWidth: 4,
    borderLeftColor: colors.amber,
    borderRadius: 12,
    padding: 17,
    marginTop: 12,
  },
  noteTitle: { color: colors.ink, fontWeight: "900" },
  noteBody: { color: colors.muted, lineHeight: 20, marginTop: 5 },
});
