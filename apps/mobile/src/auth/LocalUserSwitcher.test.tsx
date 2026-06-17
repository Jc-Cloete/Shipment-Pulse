import { render } from "@testing-library/react-native";
import { LocalAuthProvider } from "./local-auth";
import { LocalUserSwitcher } from "./LocalUserSwitcher";

describe("LocalUserSwitcher", () => {
  it("renders customer, admin, and driver role choices", async () => {
    const { getByText } = await render(
      <LocalAuthProvider>
        <LocalUserSwitcher />
      </LocalAuthProvider>,
    );

    expect(getByText("Riley Customer")).toBeTruthy();
    expect(getByText("Avery Dispatcher")).toBeTruthy();
    expect(getByText("Maya Driver")).toBeTruthy();
  });
});
