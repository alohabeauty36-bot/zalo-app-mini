import { useParams } from "zmp-ui";
import { Screen } from "../../components/Screen";
import { policies, UPDATED } from "./policies";
import { PolicyPage } from "./PolicyPage";
import { useStore } from "./useStore";

/** Một chính sách. */
export function PolicyDetailPage() {
  const { id } = useParams();
  const phone = useStore().data?.phone;
  const policy = policies(phone).find((p) => p.id === id);
  if (!policy) return <PolicyPage />;
  return (
    <Screen title={policy.name} back>
      <div className="stack">
        {policy.sections.map((section) => (
          <section key={section.title} className="card policy">
            <h2>{section.title}</h2>
            <ul>
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
        <p className="hint">
          {import.meta.env.VITE_DON_VI}. Áp dụng từ {UPDATED}.
        </p>
      </div>
    </Screen>
  );
}
