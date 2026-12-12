import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CancelOrderDialog } from "./cancel-order-dialog";

function renderDialog(overrides: Partial<Parameters<typeof CancelOrderDialog>[0]> = {}) {
  const props = {
    orderId: "OM-1041",
    customerName: "Mr. Iyer",
    onConfirm: jest.fn(),
    onDismiss: jest.fn(),
    ...overrides,
  };

  render(<CancelOrderDialog {...props} />);
  return props;
}

test("shows the order id and customer name", () => {
  renderDialog();

  expect(screen.getByRole("dialog", { name: "Confirm cancellation" })).toBeInTheDocument();
  expect(screen.getByText("Cancel order OM-1041?")).toBeInTheDocument();
  expect(screen.getByText(/Mr\. Iyer/)).toBeInTheDocument();
});

test("cancels the order after risk acknowledgement", async () => {
  const { onConfirm } = renderDialog();

  await userEvent.click(screen.getByRole("checkbox"));
  await userEvent.click(screen.getByText("Cancel the order"));

  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(onConfirm).toHaveBeenCalledWith("OM-1041");
});

test("keeps the order and dismisses the dialog", async () => {
  const { onConfirm, onDismiss } = renderDialog();

  await userEvent.click(screen.getByText("Keep the order"));

  expect(onDismiss).toHaveBeenCalledTimes(1);
  expect(onConfirm).not.toHaveBeenCalled();
});

test("does not allow cancellation before risk acknowledgement", async () => {
  const { onConfirm } = renderDialog();
  const confirmButton = screen.getByText("Cancel the order");

  expect(confirmButton).toBeDisabled();
  await userEvent.click(confirmButton);

  expect(onConfirm).not.toHaveBeenCalled();
});

test("unticking the acknowledgement disables cancellation again", async () => {
  renderDialog();
  const checkbox = screen.getByRole("checkbox");
  const confirmButton = screen.getByText("Cancel the order");

  await userEvent.click(checkbox);
  expect(confirmButton).toBeEnabled();

  await userEvent.click(checkbox);
  expect(confirmButton).toBeDisabled();
});

test("dismissing after acknowledgement does not cancel the order", async () => {
  const { onConfirm, onDismiss } = renderDialog();

  await userEvent.click(screen.getByRole("checkbox"));
  await userEvent.click(screen.getByText("Keep the order"));

  expect(onDismiss).toHaveBeenCalledTimes(1);
  expect(onConfirm).not.toHaveBeenCalled();
});
