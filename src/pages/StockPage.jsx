import React from "react";
import StockView from "../components/StockView";
import { usePharmacy } from "../context/PharmacyContext";

export default function StockPage() {
  const { medicines, purchases, updateStock, openModal, notify } = usePharmacy();

  return (
    <StockView
      medicines={medicines}
      purchases={purchases}
      updateStock={updateStock}
      openModal={openModal}
      notify={notify}
    />
  );
}
