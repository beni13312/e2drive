import React from "react";
import CheckIcon from "../../assets/icons/check.svg?react";

function Checkbox() {
    const handleCheck = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {

        } else {

        }
    };

    return (
        <label
            onClick={(e) => e.stopPropagation()}
            className="relative inline-flex items-center justify-center w-5 h-5 cursor-pointer"
        >
            <input
                type="checkbox"
                onChange={handleCheck}
                className="peer w-5 h-5 appearance-none border-2 cursor-pointer border-app-border checked:bg-accent checked:border-accent rounded"
            />
            <CheckIcon className="absolute size-4 text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" />
        </label>
    );
}

export default Checkbox;
