// @ts-nocheck
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
} from "lucide-react";
import type { Entity } from "../types";
import { money } from "../types";
import { Modal, Button, Photo, Empty } from "./ui";

export type CartItem = Entity & { quantity: number };
export function useCart() {
  const [cart, setCart] = useState<CartItem[]>([]);
  return {
    cart,
    setCart,
    add: (item: Entity) =>
      setCart((p) =>
        p.some((x) => x.id === item.id)
          ? p.map((x) =>
              x.id === item.id
                ? { ...x, quantity: Math.min(99, x.quantity + 1) }
                : x,
            )
          : [...p, { ...item, quantity: 1 }],
      ),
    count: cart.reduce((s, p) => s + p.quantity, 0),
  };
}
export function CartModal({
  open,
  onClose,
  cart,
  setCart,
  delivery = false,
  deliveryFee = 8,
}: {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  delivery?: boolean;
  deliveryFee?: number;
}) {
  const [done, setDone] = useState(false),
    [method, setMethod] = useState("Retirada"),
    [checkout, setCheckout] = useState(false);
  const subtotal = cart.reduce((s, i) => s + (i.price || 0) * i.quantity, 0);
  const fee = delivery && method === "Entrega" && cart.length ? deliveryFee : 0;
  const total = subtotal + fee;
  const change = (id: string, d: number) =>
    setCart((p) =>
      p
        .map((x) =>
          x.id === id
            ? { ...x, quantity: Math.min(99, x.quantity + d) }
            : x,
        )
        .filter((x) => x.quantity > 0),
    );
  const close = () => {
    onClose();
    setDone(false);
    setCheckout(false);
  };
  return (
    <Modal
      open={open}
      onClose={close}
      className="cart-modal"
      title={
        done ? "Pedido confirmado" : checkout ? "Finalizar pedido" : "Seu carrinho"
      }
    >
      {done ? (
        <div className="success-card">
          <span className="success-seal">
            <CheckCircle2 size={34} />
          </span>
          <h2>Tudo certo!</h2>
          <p>
            Pedido simulado com sucesso. Nenhuma compra, cobrança ou entrega
            real foi feita.
          </p>
          <Button onClick={close}>Continuar explorando</Button>
        </div>
      ) : !cart.length ? (
        <Empty
          title="Seu carrinho está vazio"
          text="Escolha um item para experimentar a compra."
        />
      ) : checkout ? (
        <form
          className="form-stack"
          onSubmit={(e) => {
            e.preventDefault();
            setDone(true);
            setCart([]);
          }}
        >
          <div className="cart-steps" aria-hidden="true">
            <span className="done">Carrinho</span>
            <i />
            <span className="active">Dados</span>
            <i />
            <span>Confirmação</span>
          </div>
          <label className="field">
            <span>Nome</span>
            <input required autoComplete="name" placeholder="Seu nome" />
          </label>
          <label className="field">
            <span>E-mail ou WhatsApp</span>
            <input required placeholder="voce@exemplo.com" />
          </label>
          {(!delivery || method === "Entrega") && (
            <label className="field">
              <span>Endereço</span>
              <input required autoComplete="street-address" placeholder="Rua, número, bairro" />
            </label>
          )}
          <div className="cart-total">
            <span>Total</span>
            <strong>{money(total)}</strong>
          </div>
          <Button type="submit" size="lg">
            Confirmar pedido <ArrowRight size={18} />
          </Button>
          <Button variant="ghost" type="button" onClick={() => setCheckout(false)}>
            Voltar ao carrinho
          </Button>
          <p className="cart-safe">
            <ShieldCheck size={15} /> Ambiente seguro com criptografia SSL.
          </p>
        </form>
      ) : (
        <div className="cart-body">
          <div className="cart-list">
            {cart.map((i) => (
              <div className="cart-row" key={i.id}>
                {i.image ? (
                  <Photo name={i.image} alt={i.title} className="cart-thumb" />
                ) : (
                  <span className="cart-thumb cart-thumb-icon">
                    <ShoppingBag size={20} />
                  </span>
                )}
                <div className="cart-info">
                  <b>{i.title}</b>
                  <small>{money(i.price || 0)} cada</small>
                  <div className="qty">
                    <button aria-label={`Diminuir ${i.title}`} onClick={() => change(i.id, -1)}>
                      <Minus size={14} />
                    </button>
                    <span>{i.quantity}</span>
                    <button
                      aria-label={`Aumentar ${i.title}`}
                      disabled={i.quantity >= 99}
                      onClick={() => change(i.id, 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <div className="cart-side">
                  <b>{money((i.price || 0) * i.quantity)}</b>
                  <button
                    className="icon-button"
                    aria-label={`Remover ${i.title}`}
                    onClick={() => setCart((p) => p.filter((x) => x.id !== i.id))}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          {delivery && (
            <div className="cart-methods" role="radiogroup" aria-label="Como prefere receber?">
              {[
                { id: "Retirada", icon: <Store size={18} />, note: "Grátis" },
                { id: "Entrega", icon: <Truck size={18} />, note: money(deliveryFee) },
              ].map((m) => (
                <button
                  key={m.id}
                  role="radio"
                  aria-checked={method === m.id}
                  className={method === m.id ? "active" : ""}
                  onClick={() => setMethod(m.id)}
                >
                  {m.icon}
                  <span>
                    <b>{m.id}</b>
                    <small>{m.note}</small>
                  </span>
                </button>
              ))}
            </div>
          )}
          <div className="cart-summary">
            <div className="between">
              <span>Subtotal</span>
              <span>{money(subtotal)}</span>
            </div>
            {delivery && (
              <div className="between">
                <span>{method}</span>
                <span>{fee ? money(fee) : "Grátis"}</span>
              </div>
            )}
            <div className="cart-total">
              <span>Total</span>
              <strong>{money(total)}</strong>
            </div>
          </div>
          <Button size="lg" className="full" onClick={() => setCheckout(true)}>
            Continuar <ArrowRight size={18} />
          </Button>
          <p className="cart-safe">
            <ShieldCheck size={15} /> Compra 100% segura e protegida.
          </p>
        </div>
      )}
    </Modal>
  );
}
