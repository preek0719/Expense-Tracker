export interface ListResponse<T> {
    items: T[];
}

export interface TransactionResponse {
    id: number,
    transactionDate: string,
    transactionAmount: number,
    transactionType: string,
}

export interface BudgetResponse {
    id: number,
    updatedDate: string,
    budget: number,
    expense: number,
    balance: number
}

export interface TransactionTypes {
    id: number,
    transactionType: string
}

export interface NewTransaction {
    date: string,
    transactionAmount: number,
    transactionType: string,
}

export interface NewBudget {
    budget: number,
}

export interface NewUser {
    userName: string,
    email: string,
    password: string
}

export async function getAllTransactions(fromDate?: string, toDate?: string): Promise<TransactionResponse[]> {

    const queryParams = new URLSearchParams();
    if(fromDate) {
        queryParams.append("fromDate", fromDate);
    }
    if(toDate) {
         queryParams.append("toDate", toDate);
    }
    const response = await fetch(`http://localhost:5152/transactions?${queryParams}`, {
    credentials: "include",
    });
    return await response.json();
}


export async function getAllTransactionTypes(): Promise<TransactionTypes[]> {
     const response = await fetch("http://localhost:5152/transactions/transactionType");
    return await response.json();
}

export async function getTransaction(): Promise<TransactionResponse[]> {
     const response = await fetch("http://localhost:5152/transactions/transaction");
    return await response.json();
}

export async function getBudget(fromDate?: string, toDate?: string): Promise<BudgetResponse> {
     const queryParams = new URLSearchParams();
    if(fromDate) {
        queryParams.append("fromDate", fromDate);
    }
    if(toDate) {
         queryParams.append("toDate", toDate);
    }
    const response = await fetch("http://localhost:5152/transactions/budget?${queryParams}", {
    credentials: "include",
    });
    return await response.json();
}

export async function addTransaction(newTransaction: NewTransaction) {
    const response = await fetch("http://localhost:5152/transactions/addTransaction", {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(newTransaction), 
    });
    
    if (!response.ok) {
        throw new Error(await response.json())
    }
}

export async function removeTransaction(id: number) {
    const response = await fetch(`http://localhost:5152/transactions/${id}`, {
        method: "DELETE", 
        credentials: "include",       
    });
    
    if (!response.ok) {
        throw new Error(await response.json())
    }
}

export async function addBudget(newBudget: NewBudget) {
    const response = await fetch("http://localhost:5152/transactions/addBudget", {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(newBudget), 
    });
    
    if (!response.ok) {
        throw new Error(await response.json())
    }
}

export async function removeBudget(newBudget: NewBudget) {
    const response = await fetch("http://localhost:5152/transactions/removeBudget", {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(newBudget), 
    });
    
    if (!response.ok) {
        throw new Error(await response.json())
    }
}

export async function logIn(email: string, password: string) {
    

    const response = await fetch("http://localhost:5152/users/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "include",
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
        let errorMessage = "Login Failed";
        try {
             const errorData = await response.json();
             errorMessage = errorData.message || errorMessage;
        } catch {
            errorMessage = response.statusText || errorMessage;
        }

        throw new Error(errorMessage);
    }
    
    return response.json();
}

export async function createUser(newUser: {userName: string, email: string, password: string}) {
    

     const response = await fetch("http://localhost:5152/users/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newUser)
    });
     if (!response.ok) {
        let errorMessage = "User not created";
        try {
             const errorData = await response.json();
             errorMessage = errorData.message || errorMessage;
        } catch {
            errorMessage = response.statusText || errorMessage;
        }

        throw new Error(errorMessage);
    }
    
    return response.json();
}



